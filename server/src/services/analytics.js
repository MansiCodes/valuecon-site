import { TIMEZONE } from "../config.js";
import { User } from "../models/User.js";
import { Visit } from "../models/Visit.js";
import { customerRef, flattenOrders, isRevenueOrder } from "./customers.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const LIVE_WINDOW_MS = 5 * 60 * 1000;

export const dayKey = (d) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Clamp a "last N days" request and list its calendar days (IST), oldest first. */
export function period(rawDays, now = Date.now()) {
  const days = Math.min(365, Math.max(1, Math.floor(Number(rawDays)) || 30));
  const keys = Array.from({ length: days }, (_, i) => dayKey(new Date(now - (days - 1 - i) * DAY_MS)));
  return { days, start: new Date(now - days * DAY_MS), keys };
}

function countBy(list, keyFn) {
  const map = new Map();
  for (const item of list) map.set(keyFn(item), (map.get(keyFn(item)) || 0) + 1);
  return map;
}

const liveVisitorCount = async () =>
  (await Visit.distinct("visitorId", { at: { $gte: new Date(Date.now() - LIVE_WINDOW_MS) } })).length;

const dailyGroup = {
  _id: { $dateToString: { format: "%Y-%m-%d", date: "$at", timezone: TIMEZONE } },
  visits: { $sum: 1 },
  visitors: { $addToSet: "$visitorId" },
};

export async function buildOverview(rawDays) {
  const { days, start, keys } = period(rawDays);
  const users = await User.find(
    {},
    { name: 1, email: 1, phone: 1, orders: 1, cart: 1, wishlist: 1, createdAt: 1, updatedAt: 1 }
  ).lean();
  const orders = flattenOrders(users);
  const recent = orders.filter((o) => new Date(o.at) >= start);
  const revenueOrders = recent.filter(isRevenueOrder);
  const revenue = revenueOrders.reduce((n, o) => n + (o.total || 0), 0);

  const [[visitAgg], live] = await Promise.all([
    Visit.aggregate([
      { $match: { at: { $gte: start } } },
      {
        $facet: {
          totals: [{ $group: { _id: null, visits: { $sum: 1 }, visitors: { $addToSet: "$visitorId" } } }],
          daily: [{ $group: dailyGroup }],
        },
      },
    ]),
    liveVisitorCount(),
  ]);
  const visits = visitAgg.totals[0]?.visits || 0;
  const visitors = visitAgg.totals[0]?.visitors.length || 0;
  const visitsByDay = new Map(visitAgg.daily.map((d) => [d._id, d.visits]));

  const series = keys.map((date) => {
    const dayOrders = recent.filter((o) => dayKey(new Date(o.at)) === date);
    return {
      date,
      orders: dayOrders.length,
      revenue: dayOrders.filter(isRevenueOrder).reduce((n, o) => n + (o.total || 0), 0),
      visits: visitsByDay.get(date) || 0,
    };
  });

  const productQty = new Map();
  for (const o of recent) {
    for (const l of o.items || []) {
      const cur = productQty.get(l.productId) || { productId: l.productId, qty: 0, orders: 0 };
      cur.qty += l.qty;
      cur.orders += 1;
      productQty.set(l.productId, cur);
    }
  }

  const wishlisted = countBy(
    users.flatMap((u) => u.wishlist || []),
    (id) => id
  );
  const carts = users
    .filter((u) => (u.cart || []).length)
    .map((u) => ({ customer: customerRef(u), items: u.cart, updatedAt: u.updatedAt }))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return {
    days,
    totals: {
      revenue,
      orders: recent.length,
      paidOrders: revenueOrders.length,
      enquiries: recent.filter((o) => o.status === "enquiry").length,
      avgOrderValue: revenueOrders.length ? Math.round(revenue / revenueOrders.length) : 0,
      customers: users.length,
      newCustomers: users.filter((u) => new Date(u.createdAt) >= start).length,
      visits,
      visitors,
      liveVisitors: live,
      conversionRate: visitors ? Math.round((recent.length / visitors) * 1000) / 10 : 0,
      abandonedCarts: carts.length,
      pendingOrders: orders.filter((o) => ["placed", "paid", "processing"].includes(o.status)).length,
    },
    series,
    statusBreakdown: Object.fromEntries(countBy(orders, (o) => o.status)),
    topProducts: [...productQty.values()].sort((a, b) => b.qty - a.qty).slice(0, 8),
    topWishlisted: [...wishlisted.entries()]
      .map(([productId, count]) => ({ productId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    abandonedCarts: carts.slice(0, 8),
    recentOrders: orders.slice(0, 8),
  };
}

const rename = (rows, key) => rows.map(({ _id, ...rest }) => ({ [key]: _id, ...rest }));

export async function buildVisitReport(rawDays) {
  const { days, start, keys } = period(rawDays);
  const [agg] = await Visit.aggregate([
    { $match: { at: { $gte: start } } },
    {
      $facet: {
        totals: [
          { $group: { _id: null, visits: { $sum: 1 }, visitors: { $addToSet: "$visitorId" }, users: { $addToSet: "$userId" } } },
          {
            $project: {
              _id: 0,
              visits: 1,
              visitors: { $size: "$visitors" },
              signedIn: { $size: { $setDifference: ["$users", [null]] } },
            },
          },
        ],
        daily: [{ $group: dailyGroup }, { $project: { visits: 1, visitors: { $size: "$visitors" } } }],
        pages: [
          { $group: { _id: "$path", views: { $sum: 1 }, visitors: { $addToSet: "$visitorId" } } },
          { $project: { views: 1, visitors: { $size: "$visitors" } } },
          { $sort: { views: -1 } },
          { $limit: 12 },
        ],
        products: [
          { $match: { path: { $regex: "^/products/[^/]+$" } } },
          { $group: { _id: "$path", views: { $sum: 1 } } },
          { $sort: { views: -1 } },
          { $limit: 10 },
        ],
        devices: [{ $group: { _id: "$device", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
        browsers: [{ $group: { _id: "$browser", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
        referrers: [
          { $match: { referrer: { $ne: "" } } },
          { $group: { _id: "$referrer", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ],
        hours: [{ $group: { _id: { $hour: { date: "$at", timezone: TIMEZONE } }, count: { $sum: 1 } } }],
      },
    },
  ]);

  const [recent, live] = await Promise.all([
    Visit.find({}).sort({ at: -1 }).limit(60).populate("userId", "name email phone").lean(),
    liveVisitorCount(),
  ]);

  const daily = new Map(agg.daily.map((d) => [d._id, d]));
  const hours = new Map(agg.hours.map((h) => [h._id, h.count]));

  return {
    days,
    totals: { visits: 0, visitors: 0, signedIn: 0, ...agg.totals[0], liveVisitors: live },
    series: keys.map((date) => ({
      date,
      visits: daily.get(date)?.visits || 0,
      visitors: daily.get(date)?.visitors || 0,
    })),
    pages: rename(agg.pages, "path"),
    products: agg.products.map((p) => ({ slug: p._id.slice("/products/".length), views: p.views })),
    devices: rename(agg.devices, "device"),
    browsers: rename(agg.browsers, "browser"),
    referrers: rename(agg.referrers, "referrer"),
    hours: Array.from({ length: 24 }, (_, h) => hours.get(h) || 0),
    recent: recent.map((v) => ({
      visitorId: v.visitorId,
      path: v.path,
      device: v.device,
      browser: v.browser,
      referrer: v.referrer,
      at: v.at,
      customer: v.userId ? customerRef(v.userId) : null,
    })),
  };
}
