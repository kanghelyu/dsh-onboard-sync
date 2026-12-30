// 同频 Onboard Sync — assembled client styles.
// Every selector is scoped under .ob-root / .ob-view-host / our own attributes.

import { core } from "./styles-core.js";
import { overview } from "./styles-overview.js";
import { standards } from "./styles-standards.js";
import { authoring } from "./styles-authoring.js";
import { bridge } from "./styles-bridge.js";
import { flow } from "./styles-flow.js";
import { review } from "./styles-review.js";
import { doctor } from "./styles-doctor.js";
import { insightsStyles } from "./styles-insights.js";
import recipesStyles from "./styles-recipes.js";
import deliveryStyles from "./styles-delivery.js";
import { settings } from "./styles-settings.js";
import { overlays } from "./styles-overlays.js";
import { refresh } from "./styles-refresh.js";
import { documents } from "./styles-documents.js";
import { repos } from "./styles-repos.js";
import { t } from "./i18n.js";
export const styles = [core, overview, standards, authoring, bridge, flow, review, doctor, insightsStyles, recipesStyles, deliveryStyles, settings, overlays, refresh, documents, repos].join("\n");
export const STYLES = styles;
