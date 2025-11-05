import { RequestHandler, Request, Response } from "express";
import prisma from "../../utils/prisma-client";
import { splitIntoSectionsNoIntro } from "../../utils/split-into-sections";

export const getBlogBySlug: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { slug } = req.params;

    if (!slug) {
      res.status(400).json({
        messages: [{ type: "error", message: "Slug is required." }],
        data: null,
      });
      return;
    }

    const blog = await prisma.blog.findFirst({
      where: { slug, isPublished: true }, // 👈 Only fetch if published
      include: {
        author: true,
        seo: true,
      },
    });

    if (!blog) {
      res.status(404).json({
        messages: [
          { type: "error", message: "Blog not found or unpublished." },
        ],
        data: null,
      });
      return;
    }
    // 👇 Process contentHtml into structured sections
    const sections = blog.contentHtml
      ? splitIntoSectionsNoIntro(blog.contentHtml)
      : [];
    // 👇 Attach sections inside the blog object
    const blogWithSections = {
      ...blog,
      sections,
    };
    res.status(200).json({
      messages: [{ type: "success", message: "Blog fetched successfully." }],
      data: { blog: blogWithSections },
    });
  } catch (error) {
    console.error("Error fetching blog by slug:", error);
    res.status(500).json({
      messages: [{ type: "error", message: "Failed to fetch blog." }],
      data: null,
    });
  }
};
