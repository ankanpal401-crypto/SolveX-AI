
from io import BytesIO

from pypdf import PdfReader
from docx import Document


def extract_pdf_text(file_bytes):
    """Extract text from a PDF file."""

    try:
        reader = PdfReader(BytesIO(file_bytes))

        if reader.is_encrypted:
            raise ValueError("Password-protected PDFs are not supported.")

        text = []

        for page in reader.pages:
            text.append(page.extract_text() or "")

        result = "\n".join(text).strip()

        if not result:
            raise ValueError(
                "No readable text found in this PDF."
            )

        return result

    except ValueError:
        raise

    except Exception as error:
        raise ValueError(
            "Could not read this PDF file."
        ) from error


def extract_docx_text(file_bytes):
    """Extract text from a Word document."""

    try:
        document = Document(BytesIO(file_bytes))

        text = []

        for paragraph in document.paragraphs:
            if paragraph.text.strip():
                text.append(paragraph.text)

        for table in document.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        text.append(cell.text)

        result = "\n".join(text).strip()

        if not result:
            raise ValueError(
                "No readable text found in this Word document."
            )

        return result

    except ValueError:
        raise

    except Exception as error:
        raise ValueError(
            "Could not read this Word document."
        ) from error


def extract_txt_text(file_bytes):
    """Extract text from a TXT file."""

    try:
        return file_bytes.decode("utf-8-sig").strip()

    except UnicodeDecodeError as error:
        raise ValueError(
            "This TXT file must use UTF-8 encoding."
        ) from error
