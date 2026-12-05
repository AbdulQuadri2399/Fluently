import { treeCardMeta } from "@/components/canvas/NodeCard.meta";
import { findingsListMeta } from "@/components/email/EmailAuditSection.meta";
import { citationMarkerMeta } from "@/components/report/CitationMarker.meta";
import { dialogMeta } from "@/components/ui/dialog.meta";
import { textFieldMeta } from "@/components/ui/input.meta";
import { tableMeta } from "@/components/ui/table.meta";
import { textAreaMeta } from "@/components/ui/textarea.meta";
import { toastMeta } from "@/components/ui/toaster.meta";
import { strengthTagMeta } from "@/components/canvas/StrengthTag.meta";
import { buttonMeta } from "@/components/ui/button.meta";
import { statusCircleMeta } from "@/components/ui/status-circle.meta";
import { badgeMeta } from "@/components/ui/badge.meta";
import { checkboxMeta } from "@/components/ui/checkbox.meta";
import { menuMeta } from "@/components/ui/dropdown-menu.meta";
import { labelMeta } from "@/components/ui/label.meta";
import { radioGroupMeta } from "@/components/ui/radio-group.meta";
import { sheetMeta } from "@/components/ui/sheet.meta";
import { skeletonMeta } from "@/components/ui/skeleton.meta";
import { tabsMeta } from "@/components/ui/tabs.meta";
import { tooltipMeta } from "@/components/ui/tooltip.meta";
import { addCardDialogMeta } from "@/components/canvas/AddCardDialog.meta";
import { attachmentStripMeta } from "@/components/canvas/AttachmentStrip.meta";
import { canvasControlsMeta } from "@/components/canvas/CanvasControls.meta";
import { decisionBarMeta } from "@/components/canvas/CheckpointBar.meta";
import { connectorMeta } from "@/components/canvas/DashedEdge.meta";
import { sidePanelMeta } from "@/components/canvas/Inspector.meta";
import { laneMeta } from "@/components/canvas/Lane.meta";
import { listViewMeta } from "@/components/canvas/ListView.meta";
import { projectHeaderMeta } from "@/components/canvas/ProjectShell.meta";
import { propertyListMeta } from "@/components/canvas/PropertyList.meta";
import { runProgressMeta } from "@/components/canvas/RunProgress.meta";
import { emailPreviewMeta } from "@/components/email/EmailPreview.meta";
import { measuredFactsMeta } from "@/components/email/EmailRenderSection.meta";
import { linkListMeta } from "@/components/email/LinkList.meta";
import { phoneFrameMeta } from "@/components/email/PhoneFrame.meta";
import { coachedFieldMeta } from "@/components/intake/CoachedField.meta";
import { fileDropZoneMeta } from "@/components/intake/UploadList.meta";
import { referenceListMeta } from "@/components/report/ReferenceList.meta";
import { reportLayoutMeta } from "@/components/report/ReportView.meta";
import { appShellMeta } from "@/components/shell/AppShell.meta";
import { sidebarMeta } from "@/components/shell/Sidebar.meta";
import { avatarMeta } from "@/components/ui/avatar.meta";
import { bannerMeta } from "@/components/ui/banner.meta";
import { emptyStateMeta } from "@/components/ui/empty-state.meta";
import { hoverCardMeta } from "@/components/ui/hover-card.meta";
import { iconButtonMeta } from "@/components/ui/icon-button.meta";
import { iconMeta } from "@/components/ui/icon.meta";
import { inlineAlertMeta } from "@/components/ui/inline-alert.meta";
import { pageHeaderMeta } from "@/components/ui/page-header.meta";
import { searchFieldMeta } from "@/components/ui/search-field.meta";
import { segmentedControlMeta } from "@/components/ui/segmented-control.meta";
import { selectMeta } from "@/components/ui/select.meta";
import { textLinkMeta } from "@/components/ui/text-link.meta";
import { evidenceKindMeta } from "@/components/canvas/EvidenceKind.meta";
import { reportCardMeta } from "@/components/canvas/ReportCard.meta";
import type { ComponentMeta } from "./schema";

/**
 * Every component description, in one place (the one canonical list). Add a component here when
 * its *.meta.ts is written; a test fails if a meta file exists that isn't listed.
 */
export const registry: ComponentMeta[] = [
  buttonMeta,
  statusCircleMeta,
  strengthTagMeta,
  treeCardMeta,
  textFieldMeta,
  textAreaMeta,
  dialogMeta,
  toastMeta,
  tableMeta,
  findingsListMeta,
  citationMarkerMeta,
  badgeMeta,
  checkboxMeta,
  menuMeta,
  labelMeta,
  radioGroupMeta,
  sheetMeta,
  skeletonMeta,
  tabsMeta,
  tooltipMeta,
  addCardDialogMeta,
  attachmentStripMeta,
  canvasControlsMeta,
  decisionBarMeta,
  connectorMeta,
  sidePanelMeta,
  laneMeta,
  listViewMeta,
  projectHeaderMeta,
  propertyListMeta,
  runProgressMeta,
  emailPreviewMeta,
  measuredFactsMeta,
  linkListMeta,
  phoneFrameMeta,
  coachedFieldMeta,
  fileDropZoneMeta,
  referenceListMeta,
  reportLayoutMeta,
  appShellMeta,
  sidebarMeta,
  avatarMeta,
  bannerMeta,
  emptyStateMeta,
  hoverCardMeta,
  iconButtonMeta,
  iconMeta,
  inlineAlertMeta,
  pageHeaderMeta,
  searchFieldMeta,
  segmentedControlMeta,
  selectMeta,
  textLinkMeta,
  evidenceKindMeta,
  reportCardMeta,
];

/** The short list agents scan first (design-system/metadata/index.json). */
export function buildIndex(metas: ComponentMeta[] = registry) {
  return metas
    .map((m) => ({
      name: m.component.name,
      category: m.component.category,
      type: m.component.type,
      status: m.component.status,
      priority: m.aiHints.priority,
      description: m.component.description,
      path: m.component.path,
      metadata: m.component.path.replace(/\.tsx$/, ".meta.ts"),
      tokens: m.component.path.replace(/\.tsx$/, ".tokens.json"),
      keywords: m.aiHints.keywords,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
