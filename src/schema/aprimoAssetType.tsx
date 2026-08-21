import { defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons";
import { APRIMO_ASSET_TYPE } from "../lib/reference";
import {
  fileNameFromUrl,
  isDisplayableImage,
  thumbnailSrc,
} from "../lib/mediaType";

/**
 * The object stored for one Aprimo selection.
 *
 * Every field is `readOnly`: they come from Aprimo, and an editor retyping one
 * here would leave the document disagreeing with the DAM. The plugin's own
 * input writes them.
 *
 * `publicUri` is the only field a front end strictly needs. `aprimoId` and
 * `renditionId` identify the record and rendition that were picked.
 */
export const aprimoAssetType = defineType({
  name: APRIMO_ASSET_TYPE,
  title: "Aprimo asset",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "publicUri",
      title: "Public link",
      type: "url",
      readOnly: true,
    }),
    defineField({
      name: "aprimoId",
      title: "Aprimo record ID",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "renditionId",
      title: "Rendition ID",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "selectedAt",
      title: "Selected at",
      type: "datetime",
      readOnly: true,
    }),
  ],
  preview: {
    select: { title: "title", publicUri: "publicUri" },
    prepare({ title, publicUri }) {
      const uri = typeof publicUri === "string" ? publicUri : "";
      const fileName = uri ? fileNameFromUrl(uri) : "";

      return {
        title: typeof title === "string" && title ? title : fileName,
        // Says where the file lives, in the one place an editor scanning a
        // list will actually look.
        subtitle: fileName ? `Aprimo · ${fileName}` : "Aprimo",
        // Handing a PDF or a TIFF to an <img> renders a broken-image glyph, so
        // those fall through to the type icon.
        media:
          uri && isDisplayableImage(fileName) ? (
            <img alt="" src={thumbnailSrc(uri)} />
          ) : (
            ImageIcon
          ),
      };
    },
  },
});
