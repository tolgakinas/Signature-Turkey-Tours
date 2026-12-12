/**
 * Standalone entry that registers WebMCP tools as early as possible on page
 * load. It is loaded before the main app bundle in index.html and imports only
 * static tour data, so a failure in React, Firebase or any other app code can
 * never stop in-browser agents from seeing the site's tools.
 */
import { registerWebMcpTools } from './utils/webMcp';

registerWebMcpTools();
