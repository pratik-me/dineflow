import type { Request, Response } from "express";
import { prisma } from "@repo/database";


export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const now = new Date();

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);

    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 14);

    const calculateTrend = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    // 1. Fetch Current 7 Days Orders
    const currentOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        status: { not: "CANCELLED" },
      },
    });

    // 2. Fetch Previous 7 Days Orders
    const previousOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo },
        status: { not: "CANCELLED" },
      },
    });

    // 3. Aggregate Data
    const currentRevenue = currentOrders
      .filter((o: any) => o.paymentStatus === "PAID")
      .reduce((sum: number, order: any) => sum + order.totalAmount, 0);
    const previousRevenue = previousOrders
      .filter((o: any) => o.paymentStatus === "PAID")
      .reduce((sum: number, order: any) => sum + order.totalAmount, 0);

    const currentDineIn = currentOrders.filter(
      (o: any) => o.orderType === "DINE_IN",
    ).length;
    const previousDineIn = previousOrders.filter(
      (o: any) => o.orderType === "DINE_IN",
    ).length;

    const currentTakeAway = currentOrders.filter(
      (o: any) => o.orderType === "TAKEAWAY" || o.orderType === "DELIVERY",
    ).length;
    const previousTakeAway = previousOrders.filter(
      (o: any) => o.orderType === "TAKEAWAY" || o.orderType === "DELIVERY",
    ).length;

    res.status(200).json({
      revenue: {
        value: currentRevenue,
        trend: calculateTrend(currentRevenue, previousRevenue),
      },
      orders: {
        value: currentOrders.length,
        trend: calculateTrend(currentOrders.length, previousOrders.length),
      },
      dineIn: {
        value: currentDineIn,
        trend: calculateTrend(currentDineIn, previousDineIn),
      },
      takeAway: {
        value: currentTakeAway,
        trend: calculateTrend(currentTakeAway, previousTakeAway),
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};

export const getDashboardCharts = async (req: Request, res: Response) => {
  try {
    const now = new Date();

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // Fetch all PAID orders from the last 7 days
    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        status: { notIn: ["CANCELLED"] },
        paymentStatus: "PAID",
      },
      include: {
        items: {
          include: {
            menuItem: {
              include: { category: true },
            },
          },
        },
      },
    });

    //? 1. Process Daily Sales (For the Area Chart)
    const dailySales: Record<string, number> = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
      dailySales[dayLabel] = 0;
    }

    let totalIncome = 0;

    orders.forEach((order: any) => {
      totalIncome += order.totalAmount;
      const orderDayLabel = new Date(order.createdAt).toLocaleDateString(
        "en-US",
        { weekday: "short" },
      );

      if (dailySales[orderDayLabel] !== undefined) {
        dailySales[orderDayLabel] += order.totalAmount;
      }
    });

    const salesData = Object.entries(dailySales).map(([time, sales]) => ({
      time,
      sales: Number(sales.toFixed(2)),
    }));

    //? 2. Process Category Income (For the Donut Chart)
    const categoryTotals: Record<string, number> = {};

    orders.forEach((order: any) => {
      order.items.forEach((item: any) => {
        const catName = item.menuItem?.category?.name || "Uncategorized";
        const itemTotal = item.price * item.quantity;

        if (!categoryTotals[catName]) categoryTotals[catName] = 0;
        categoryTotals[catName] += itemTotal;
      });
    });

    const colors = [
      "#10b981", // Emerald
      "#ef4444", // Red
      "#eab308", // Yellow
      "#3b82f6", // Blue
      "#8b5cf6", // Purple
      "#f97316", // Orange
    ];

    const categoryData = Object.entries(categoryTotals)
      .filter(([_, value]) => value > 0)
      .map(([name, value], idx) => ({
        name,
        value: Number(value.toFixed(2)),
        color: colors[idx % colors.length],
      }));

    if (categoryData.length === 0) {
      categoryData.push({ name: "No Sales Yet", value: 1, color: "#e2e8f0" });
    }

    res.status(200).json({
      salesData,
      categoryData,
      totalIncome: Number(totalIncome.toFixed(2)),
    });
  } catch (error) {
    console.error("Dashboard Charts Error:", error);
    res.status(500).json({ error: "Failed to fetch chart data" });
  }
};

export const getDashboardLists = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    //? 1. Trending Dishes (Past 7 Days)
    // Fetch all items from valid orders in the last 7 days
    const recentOrderItems = await prisma.orderItem.findMany({
      where: {
        order: {
          createdAt: { gte: sevenDaysAgo },
          status: { notIn: ["CANCELLED"] },
        },
      },
      include: {
        menuItem: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    const itemCounts: Record<
      string,
      { name: string; image: string | null; orders: number }
    > = {};

    recentOrderItems.forEach((item: any) => {
      const id = item.menuItem.id;
      if (!itemCounts[id]) {
        itemCounts[id] = {
          name: item.menuItem.name,
          image: item.menuItem.image,
          orders: 0,
        };
      }
      itemCounts[id].orders += item.quantity;
    });

    const trendingDishes = Object.entries(itemCounts)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 4);

    //? 2. Out of Stock Dishes
    const outOfStockItems = await prisma.menuItem.findMany({
      where: { isAvailable: false },
      select: { id: true, name: true, image: true },
      take: 4, // Limit to 4 for the dashboard preview
    });

    res.status(200).json({
      trendingDishes,
      outOfStock: outOfStockItems,
    });
  } catch (error) {
    console.error("Dashboard Lists Error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard lists" });
  }
};