import express from "express";
import puppeteer from "puppeteer";

const app = express();
app.use(express.json({ limit: "15mb" }));

app.get("/", (req, res) => {
  res.send("OK");
});

app.post("/pdf", async (req, res) => {
  try {
    const { html } = req.body;

    if (!html) {
      return res.status(400).json({ error: "html is required" });
    }

    const browser = await puppeteer.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true
    });

    await browser.close();

   res.status(200);
res.setHeader("Content-Type", "application/pdf");
res.setHeader(
  "Content-Disposition",
  'attachment; filename="Google_preview.pdf"'
);
res.setHeader("Content-Length", pdf.length);
res.setHeader("Content-Encoding", "identity");
res.send(Buffer.from(pdf));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "pdf render failed" });
  }
});

app.listen(3000, () => {
  console.log("PDF service running on :3000");
});
