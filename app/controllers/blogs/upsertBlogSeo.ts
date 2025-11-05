import { RequestHandler } from "express";
import prisma from "../../utils/prisma-client";

export const upsertBlogSEO: RequestHandler = async (
  req,
  res
): Promise<void> => {
  try {
    const { blogId, seoTitle, seoDescription, seoImageAlt, schemaJson } =
      req.body;

    if (!blogId) {
      res.status(400).json({
        messages: [{ type: "error", message: "blogId is required." }],
        data: null,
      });
      return;
    }

    const blog = await prisma.blog.findUnique({
      where: { id: Number(blogId) },
    });
    if (!blog) {
      res.status(404).json({
        messages: [{ type: "error", message: "Blog not found." }],
        data: null,
      });
      return;
    }

    let parsedSchema: any[] | undefined;
    if (schemaJson) {
      try {
        parsedSchema = Array.isArray(schemaJson)
          ? schemaJson
          : JSON.parse(schemaJson);
      } catch {
        res.status(400).json({
          messages: [{ type: "error", message: "Invalid schemaJson format." }],
          data: null,
        });
        return;
      }
    }

    const seoData: any = {};
    if (seoTitle !== undefined) seoData.seoTitle = seoTitle;
    if (seoDescription !== undefined) seoData.seoDescription = seoDescription;
    if (seoImageAlt !== undefined) seoData.seoImageAlt = seoImageAlt;
    if (parsedSchema !== undefined) seoData.schemaJson = parsedSchema;

    const seo = await prisma.blogSEO.upsert({
      where: { blogId: Number(blogId) },
      update: seoData,
      create: {
        blogId: Number(blogId),
        seoTitle: seoTitle || "",
        seoDescription: seoDescription || "",
        seoImageAlt: seoImageAlt || "",
        schemaJson: parsedSchema || [],
      },
    });

    res.status(200).json({
      messages: [{ type: "success", message: "SEO data saved successfully." }],
      data: seo,
    });
  } catch (error) {
    console.error("Error saving SEO:", error);
    res.status(500).json({
      messages: [
        {
          type: "error",
          message: "An unexpected error occurred while saving SEO data.",
        },
      ],
      data: null,
    });
  }
};
