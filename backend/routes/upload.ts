// // routes/upload.ts
// router.post("/", auth, upload.single("file"), async (req, res) => {
//   const file = req.file;
//   if (!file) return res.status(400).json({ error: "파일 없음" });

//   const uploadRow = await prisma.upload.create({
//     data: {
//       userId: req.user.id,
//       originalName: file.originalname,
//       mime: file.mimetype,
//       size: file.size,
//       storageKeyOrig: file.path,
//       status: "UPLOADED",
//     },
//   });

//   await queue.add("analyze", { uploadId: uploadRow.id });

//   res.json({ uploadId: uploadRow.id });
// });

// router.get("/:id", auth, async (req, res) => {
//   const data = await prisma.analysisResult.findUnique({
//     where: { uploadId: req.params.id },
//   });
//   if (!data) return res.status(404).json({ status: "PROCESSING" });
//   res.json(data);
// });

// router.get("/standard/current/:code", async (req, res) => {
//   const doc = await prisma.standardDoc.findFirst({
//     where: { docCode: req.params.code, isActive: true },
//     include: { checkItems: { include: { sources: true } } },
//   });
//   res.json(doc);
// });
