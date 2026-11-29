/**
 * Firefox's built-in data consent.
 *
 * The Firefox manifest declares what leaves the browser. A selection is
 * required, so installing the extension consents to it. The rest is
 * optional: it may be sent only after the reader grants it, and they can
 * take it back in about:addons at any time.
 * https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/
 *
 * Chromium has no such API and its manifest declares none of this, so both
 * functions answer yes there.
 */
import { ext } from './browser.ts';

export type DataType = 'authenticationInfo' | 'browsingActivity' | 'personallyIdentifyingInfo';

/** What a question to Claude carries beyond the text: the key and the page's address. */
export const CHAT_DATA: DataType[] = ['authenticationInfo', 'browsingActivity'];

type Gecko = { browser_specific_settings?: { gecko?: { data_collection_permissions?: unknown } } };

type DataPermissions = {
  request(wanted: { data_collection: DataType[] }): Promise<boolean>;
  getAll(): Promise<{ data_collection?: string[] }>;
};

function declares(): boolean {
  const manifest = ext.runtime.getManifest() as unknown as Gecko;
  return Boolean(manifest.browser_specific_settings?.gecko?.data_collection_permissions);
}

const permissions = () => ext.permissions as unknown as DataPermissions;

/**
 * Asks for the given types. Firefox only accepts this from a user gesture,
 * so call it before the first `await` of a click handler. The request is
 * made synchronously for that reason.
 */
export function requestDataConsent(types: DataType[]): Promise<boolean> {
  if (types.length === 0 || !declares()) return Promise.resolve(true);
  return permissions()
    .request({ data_collection: types })
    .catch(() => false);
}

export async function hasDataConsent(types: DataType[]): Promise<boolean> {
  if (!declares()) return true;
  const granted = (await permissions().getAll()).data_collection ?? [];
  return types.every((type) => granted.includes(type));
}
