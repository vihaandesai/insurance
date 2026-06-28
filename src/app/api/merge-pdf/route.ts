import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb } from 'pdf-lib';

export async function POST(req: NextRequest) {
  try {
    const fs = require('fs');
    const path = require('path');
    const body = await req.json();
    const { files, applicantName } = body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const pdfDoc = await PDFDocument.create();

    // Load logo
    const logoPath = path.join(process.cwd(), 'public', 'logo.png');
    let logoImg: any = null;
    try {
      const logoBytes = fs.readFileSync(logoPath);
      logoImg = await pdfDoc.embedPng(logoBytes);
    } catch (e) {
      console.error('Logo load failed:', e);
    }

    // Cover page
    const coverPage = pdfDoc.addPage([595, 842]); // A4
    const { width, height } = coverPage.getSize();

    // Header bar — brand blue gradient
    coverPage.drawRectangle({
      x: 0,
      y: height - 100,
      width: width,
      height: 100,
      color: rgb(0.039, 0.239, 0.569), // #0A3D91
    });

    // Red accent stripe under header
    coverPage.drawRectangle({
      x: 0,
      y: height - 104,
      width: width,
      height: 4,
      color: rgb(0.839, 0.157, 0.157), // #D62828
    });

    // Logo + brand name in header
    if (logoImg) {
      const logoScale = 50 / logoImg.height;
      const logoW = logoImg.width * logoScale;
      const logoH = logoImg.height * logoScale;
      coverPage.drawImage(logoImg, {
        x: 40,
        y: height - 75 - logoH / 2,
        width: logoW,
        height: logoH,
      });
      coverPage.drawText('Earnest Insurance', {
        x: 40 + logoW + 12,
        y: height - 58,
        size: 20,
        color: rgb(1, 1, 1),
      });
    } else {
      coverPage.drawText('Earnest Insurance', {
        x: 40,
        y: height - 58,
        size: 20,
        color: rgb(1, 1, 1),
      });
    }

    // Subtitle
    coverPage.drawText('Document Submission Report', {
      x: 40,
      y: height - 140,
      size: 26,
      color: rgb(0.1, 0.1, 0.1),
    });

    // Info section
    let infoY = height - 180;
    if (applicantName) {
      coverPage.drawText(`Applicant: ${applicantName}`, {
        x: 40,
        y: infoY,
        size: 14,
        color: rgb(0.3, 0.3, 0.3),
      });
      infoY -= 25;
    }

    coverPage.drawText(`Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, {
      x: 40,
      y: infoY,
      size: 12,
      color: rgb(0.4, 0.4, 0.4),
    });
    infoY -= 22;

    coverPage.drawText(`Total documents: ${files.length}`, {
      x: 40,
      y: infoY,
      size: 12,
      color: rgb(0.4, 0.4, 0.4),
    });
    infoY -= 40;

    // Contents section
    coverPage.drawText('Contents', {
      x: 40,
      y: infoY,
      size: 16,
      color: rgb(0.039, 0.239, 0.569),
    });
    infoY -= 10;

    // Divider line
    coverPage.drawRectangle({
      x: 40,
      y: infoY,
      width: width - 80,
      height: 1,
      color: rgb(0.839, 0.157, 0.157),
    });
    infoY -= 25;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const label = `${i + 1}. ${f.categoryName || f.category} — ${f.side}`;
      coverPage.drawText(label, {
        x: 50,
        y: infoY,
        size: 11,
        color: rgb(0.25, 0.25, 0.25),
      });
      infoY -= 20;
    }

    // Add each file to the PDF
    for (const file of files) {
      try {
        // dataUrl format: data:image/jpeg;base64,... or data:application/pdf;base64,...
        const base64Data = file.dataUrl.split(',')[1];
        const buffer = Buffer.from(base64Data, 'base64');

        if (file.type === 'application/pdf' || file.dataUrl.startsWith('data:application/pdf')) {
          // Embed existing PDF pages
          const embeddedPdf = await PDFDocument.load(buffer);
          const pages = await pdfDoc.copyPages(embeddedPdf, embeddedPdf.getPageIndices());
          for (const page of pages) {
            pdfDoc.addPage(page);
          }
        } else {
          // Image file — add as embedded image
          let img;
          if (file.type === 'image/png' || file.dataUrl.startsWith('data:image/png')) {
            img = await pdfDoc.embedPng(buffer);
          } else {
            // jpeg and other formats — try as JPG
            try {
              img = await pdfDoc.embedJpg(buffer);
            } catch {
              // If it's a webp or other, skip for now
              continue;
            }
          }

          // Calculate fit to A4 page
          const pageWidth = 595;
          const pageHeight = 842;
          const margin = 40;
          const maxWidth = pageWidth - margin * 2;
          const maxHeight = pageHeight - margin * 2;

          const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
          const drawWidth = img.width * scale;
          const drawHeight = img.height * scale;

          const page = pdfDoc.addPage([pageWidth, pageHeight]);

          // Add category label at top
          page.drawText(`${file.categoryName || file.category} — ${file.side}`, {
            x: margin,
            y: pageHeight - 30,
            size: 10,
            color: rgb(0.4, 0.4, 0.4),
          });

          // Center the image
          page.drawImage(img, {
            x: (pageWidth - drawWidth) / 2,
            y: (pageHeight - drawHeight) / 2 - 10,
            width: drawWidth,
            height: drawHeight,
          });
        }
      } catch (fileErr) {
        console.error('Failed to add file to PDF:', file.category, fileErr);
        // Add a placeholder page for failed files
        const page = pdfDoc.addPage([595, 842]);
        page.drawText(`[Failed to embed: ${file.categoryName || file.category} — ${file.side}]`, {
          x: 50,
          y: 400,
          size: 12,
          color: rgb(0.6, 0.2, 0.2),
        });
      }
    }

    const pdfBytes = await pdfDoc.save();
    const pdfBase64 = Buffer.from(pdfBytes).toString('base64');

    return NextResponse.json({
      success: true,
      fileName: `Earnest_Insurance_Documents_${new Date().toISOString().slice(0, 10)}.pdf`,
      pdfBase64,
    });
  } catch (error: any) {
    console.error('PDF merge error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to merge PDF' }, { status: 500 });
  }
}