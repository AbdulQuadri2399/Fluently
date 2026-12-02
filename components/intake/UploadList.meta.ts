import type { ComponentMeta } from "@/lib/design-system/schema";
import { describeTokens } from "@/lib/design-system/describeTokens";
import tokens from "./UploadList.tokens.json";

/** FileDropZone's description for AI agents (specs/design-system/04 and 05). Generated from scripts/ds-metas.py. */
export const fileDropZoneMeta = {
  component: {
    name: "FileDropZone",
    category: "organisms",
    type: "input",
    description:
      "Upload rows for files on the brief (current assets, client data): a drop area with Choose files, then one row per file with its state. A bad file is rejected by name; the others still upload.",
    path: "components/intake/UploadList.tsx",
    status: "built",
  },
  props: {
    label: {
      type: "string",
      description: "What to upload, from 03.",
      required: true,
    },
    help: {
      type: "string",
      description: "Types and size limits.",
      required: true,
    },
    files: {
      type: "UploadRow[]",
      description: "Uploaded files.",
      required: true,
    },
    uploadFile: {
      type: "(kind, file) => Promise",
      description: "Uploads one file.",
      required: true,
    },
    removeFile: {
      type: "(id) => Promise",
      description: "Removes one.",
      required: true,
    },
  },
  variants: {
    axes: {
      state: ["idle", "drag-over", "uploading", "rejected"],
    },
    purpose: {
      "state.idle": "Ready: a dashed area with Choose files.",
      "state.drag-over": "A file is over it: the area tints.",
      "state.uploading": "A row shows progress.",
      "state.rejected": "A row names the file and why it was refused.",
    },
  },
  relationships: {
    requires: ["Label", "Button"],
    commonPartners: ["Brief page"],
    role: "group; the hidden file input is the control",
    keyboardSupport: "Choose files is a button reachable by Tab; each row's Remove too.",
    screenReader: "Upload results are announced; rejected files are named.",
  },
  tokens: describeTokens(tokens),
  aiHints: {
    priority: "medium",
    keywords: ["upload", "file", "drop zone", "dropzone", "attachment"],
    selectionCriteria: {
      "state.idle": "Default.",
      "state.drag-over": "While dragging.",
      "state.uploading": "During upload.",
      "state.rejected": "Wrong type or too big.",
    },
    usage: {
      useCases: ["Current assets on the brief", "Client data"],
      commonPatterns: [
        {
          name: "Upload",
          composition: "Label + FileDropZone + help",
        },
      ],
      antiPatterns: [
        {
          scenario: "Rejecting the whole batch because one file is bad",
          reason: "People lose the good ones.",
          alternative: "Reject only the bad file, by name.",
        },
      ],
    },
  },
} satisfies ComponentMeta;
