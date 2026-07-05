import type { Request, Response } from "express";
import { prisma } from "@repo/database";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "@repo/auth";
import { activitiesLog } from "@repo/database";
import { getIO } from "@repo/socket"; 

export const createMenu = async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      price,
      categoryId,
      isAvailable,
      discount,
      image,
    } = req.body;

    if (!name || !price || !categoryId) {
      return res
        .status(400)
        .json({ message: "Name, price, and categoryId are required" });
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const newMenuItem = await prisma.menuItem.create({
      data: {
        name,
        description,
        price,
        categoryId,
        isAvailable,
        image,
        discount,
      },
    });
    getIO().emit("menu-updated");
    await activitiesLog({
      userId: (req as any).user?.id,
      action: "CREATE_MENU_ITEM",
      details: `Menu item created: ${newMenuItem.name}`,
    });
    res.status(201).json(newMenuItem);
  } catch (error) {
    console.error("Error creating menu:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const {
      name,
      description,
      price,
      categoryId,
      isAvailable,
      discount,
      image,
    } = req.body;

    const updatedMenuItem = await prisma.menuItem.update({
      where: {
        id,
      },
      data: {
        name: name?.trim(),
        description: description,
        price,
        categoryId,
        isAvailable,
        image,
        discount,
      },
    });
    getIO().emit("menu-updated");
    await activitiesLog({
      userId: (req as any).user?.id,
      action: "UPDATE_MENU_ITEM",
      details: `Menu item updated: ${updatedMenuItem.name}`,
    });

    res.status(200).json({
      message: "Menu item updated successfully",
      data: updatedMenuItem,
    });
  } catch (error) {
    console.error("Error updating menu item:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getMenuItemById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    const menuItem = await prisma.menuItem.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });
    if (!menuItem) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.status(200).json(menuItem);
  } catch (error) {
    console.error("Error getting menu item by id:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params as { id: string };
    await prisma.menuItem.delete({
      where: {
        id,
      },
    });
    getIO().emit("menu-updated");
    await activitiesLog({
      userId: (req as any).user?.id,
      action: "DELETE_MENU_ITEM",
      details: `Menu item deleted: ${req.params.id}`,
    });
    res.status(200).json({ message: "Menu item deleted successfully" });
  } catch (error) {
    console.error("Error deleting menu item:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getMenuItems = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;

    const whereClause = {
      isAvailable: session?.user?.role === "ADMIN" ? undefined : true,
    };

    const [rawMenuItems, totalItems] = await Promise.all([
      prisma.menuItem.findMany({
        skip: skip,
        take: limit,
        orderBy: { name: "asc" },
        where: whereClause,
        include: {
          feedbacks: {
            select: {
              rating: true,
              comment: true,
            },
          },
        },
      }),
      prisma.menuItem.count({ where: whereClause }),
    ]);

    // Calculate the average rating for each item
    const menuItemsWithRatings = rawMenuItems.map((item: any) => {
      // Calculate average
      const totalRatings = item.feedbacks.reduce((sum: number, f: any) => sum + f.rating, 0);
      const averageRating =
        item.feedbacks.length > 0 ? totalRatings / item.feedbacks.length : 0;

      // Extract feedbacks out so we don't send useless arrays to the frontend
      const { feedbacks, ...itemData } = item;

      return {
        ...itemData,
        averageRating: Number(averageRating.toFixed(1)),
        totalReviews: item.feedbacks.length,
        feedbacks: item.feedbacks,
      };
    });

    const totalPages = Math.ceil(totalItems / limit);

    res.status(200).json({
      data: menuItemsWithRatings,
      totalItems,
      itemsPerPage: limit,
      currentPage: page,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    });
  } catch (error) {
    console.log("Error getting menu items:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//? AI for menu generation
export const smartMenu = async (req: Request, res: Response) => {
  try {
    // TODO: Add Inngest (for generate.feedback)
    await activitiesLog({
      userId: (req as any).user?.id,
      action: "GENERATE_FEEDBACK",
      details: `AI feedback generation started in the background!`,
    });
    res
      .status(200)
      .json({ message: "AI Feedback generation started in the background!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to trigger AI" });
  }
};

//? AI for menu item
export const generateMenuItem = async (req: Request, res: Response) => {
  try {
    // TODO: Add Inngest (generate.menu-item)
    await activitiesLog({
      userId: (req as any).user?.id,
      action: "GENERATE_MENU_ITEM",
      details: `AI menu item generation started in the background!`,
    });
    res
      .status(200)
      .json({ message: "AI Menu Item generation started in the background!" });
  } catch (error) {
    res.status(500).json({ error: "Failed to trigger AI" });
  }
};