import { LinkedText } from "@/components/linked-text";
import { DetailButton } from "./detail-button";
import styles from "./json-view.module.css";
import { toYaml } from "./yaml";

/** Texts shorter than this are "short". */
const SHORT_LENGTH = 50;
/** Objects count as alike when at least this share of their properties is found in all of them. */
const SIMILARITY = 0.75;

type Primitive = string | number | boolean | null;
type JsonObject = Record<string, unknown>;

const isPrimitive = (value: unknown): value is Primitive => value === null || typeof value !== "object";
const isObject = (value: unknown): value is JsonObject => !isPrimitive(value) && !Array.isArray(value);
const isPrimitiveArray = (value: unknown): value is Primitive[] => Array.isArray(value) && value.every(isPrimitive);
/** What a table cell shows directly: a primitive, or an array of primitives. */
const isSimple = (value: unknown) => isPrimitive(value) || isPrimitiveArray(value);

const text = (value: Primitive) => (value === null || value === "" ? "—" : String(value));
const isShort = (value: Primitive) => text(value).length < SHORT_LENGTH;
const linked = (value: Primitive | string) => <LinkedText text={text(value)} />;
const isEmpty = (value: object) => Object.keys(value).length === 0;

/** True when every row holds, under `name`, the very key it is stored under. */
const repeatsKey = (name: string, rows: JsonObject[], rowKeys: string[]) =>
  rows.every((row, index) => row[name] === rowKeys[index]);

/**
 * An object used as a map, shown as a table: every value is an object, and either they look alike or each
 * names itself with an `id` or `key` equal to the key it is stored under. One entry is enough.
 */
function isTableOfEntries(object: JsonObject): object is Record<string, JsonObject> {
  const values = Object.values(object);
  if (values.length === 0 || !values.every((value) => isObject(value) && !isEmpty(value))) return false;
  const rows = values as JsonObject[];
  if (["id", "key"].some((name) => repeatsKey(name, rows, Object.keys(object)))) return true;
  const all = [...new Set(rows.flatMap(Object.keys))];
  const shared = all.filter((key) => rows.every((row) => key in row));
  return shared.length / all.length >= SIMILARITY;
}

type Props = {
  json: unknown;
  /**
   * False inside a popup: there is no popup of a popup, so what is left is written as a YAML-like tree.
   */
  allowDetail?: boolean;
};

/**
 * Shows parsed JSON for reading.
 *
 * Each key of the outermost object:
 * - primitive: "key: value" when short, the value under the key as a title when long
 * - array of primitives: tags when all are short, otherwise bullet points
 * - object: a two-column table; when its values are objects that look alike or name their own key, a table "key | their properties"
 * - array of objects: a table with the keys as headers
 *
 * A table cell shows primitives and arrays of primitives directly. The more complex values of a row are
 * grouped behind one Detail popup, which follows the same rules but offers no further popup.
 */
export function JsonView({ json, allowDetail = true }: Props) {
  if (!isObject(json)) return <Section value={json} allowDetail={allowDetail} />;

  return (
    <div className={styles.view}>
      {Object.entries(json).map(([key, value]) => {
        if (isPrimitive(value) && isShort(value)) {
          return (
            <div key={key}>
              <b>{linked(key)}:</b> {linked(value)}
            </div>
          );
        }
        return (
          <section key={key}>
            <h5>{linked(key)}:</h5>
            <Section value={value} allowDetail={allowDetail} />
          </section>
        );
      })}
    </div>
  );
}

/** One value at the outermost level (or the whole file, when it is not an object). */
function Section({ value, allowDetail }: { value: unknown; allowDetail: boolean }) {
  if (isPrimitive(value)) return <div className={styles.long}>{linked(value)}</div>;
  if (isPrimitiveArray(value)) return <Items items={value} />;
  if (isObject(value)) {
    if (isEmpty(value)) return <span>—</span>;
    if (!isTableOfEntries(value)) return <KeyValueTable object={value} allowDetail={allowDetail} />;
    return <ObjectTable rows={Object.values(value)} rowKeys={Object.keys(value)} allowDetail={allowDetail} />;
  }
  const items = value as unknown[];
  // An array mixing objects with other things has no columns to speak of.
  return items.every(isObject) ? <ObjectTable rows={items} allowDetail={allowDetail} /> : <Tree value={items} />;
}

/** An array of primitives. */
function Items({ items }: { items: Primitive[] }) {
  if (items.length === 0) return <span>—</span>;
  // Parsed JSON never reorders, so the position is a safe key.
  if (items.every(isShort)) {
    return (
      <div className={styles.tags}>
        {items.map((item, index) => (
          <span key={index} className={styles.tag}>
            {linked(item)}
          </span>
        ))}
      </div>
    );
  }
  return (
    <ul className={styles.list}>
      {items.map((item, index) => (
        <li key={index}>{linked(item)}</li>
      ))}
    </ul>
  );
}

function Tree({ value }: { value: unknown }) {
  return <pre className={styles.tree}>
      <LinkedText text={toYaml(value)} />
    </pre>;
}

/** A table cell. Complex values only reach it inside a popup. */
function Cell({ value }: { value: unknown }) {
  if (value === undefined) return <span>—</span>;
  if (isPrimitive(value)) return <span className={styles.long}>{linked(value)}</span>;
  if (isPrimitiveArray(value)) return <Items items={value} />;
  return <Tree value={value} />;
}

/** The complex values of one row or object, behind one button. */
function Grouped({ title, values }: { title: string; values: JsonObject }) {
  return <DetailButton title={title}>{() => <JsonView json={values} allowDetail={false} />}</DetailButton>;
}

/** One property per row, without a header. */
function KeyValueTable({ object, allowDetail }: { object: JsonObject; allowDetail: boolean }) {
  const entries = Object.entries(object);
  const shown = allowDetail ? entries.filter(([, value]) => isSimple(value)) : entries;
  const grouped = allowDetail ? entries.filter(([, value]) => !isSimple(value)) : [];

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <tbody>
          {shown.map(([key, value]) => (
            <tr key={key}>
              <th scope="row">{linked(key)}</th>
              <td>
                <Cell value={value} />
              </td>
            </tr>
          ))}
          {grouped.length > 0 && (
            <tr>
              <th scope="row">{linked(grouped.map(([key]) => key).join(", "))}</th>
              <td>
                <Grouped title={grouped.map(([key]) => key).join(", ")} values={Object.fromEntries(grouped)} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/**
 * What a row's popup is called: its `key` or `id` (in a keyed table, the key column), otherwise the
 * first three columns put together.
 */
function rowTitle(row: JsonObject, columns: string[], rowKey: string | undefined, index: number): string {
  const name = [rowKey, row.key, row.id].find((value) => (typeof value === "string" && value !== "") || typeof value === "number");
  if (name !== undefined) return String(name);

  const parts = columns
    .slice(0, 3)
    .flatMap((column) => row[column] ?? [])
    .filter((value) => isPrimitive(value) && value !== null && value !== "");
  return parts.length > 0 ? parts.join(" · ") : `Item ${index + 1}`;
}

/** One element per row. With `rowKeys`, the first column is the key each element is stored under. */
function ObjectTable({ rows, rowKeys, allowDetail }: { rows: JsonObject[]; rowKeys?: string[]; allowDetail: boolean }) {
  // An `id` or `key` that only repeats the key it is stored under gets no column of its own.
  const repeated = rowKeys ? ["id", "key"].filter((name) => repeatsKey(name, rows, rowKeys)) : [];
  const keys = [...new Set(rows.flatMap(Object.keys))].filter((key) => !repeated.includes(key));
  // A property that is complex in any row is grouped for every row, so that the columns stay the same.
  const grouped = allowDetail ? keys.filter((key) => rows.some((row) => key in row && !isSimple(row[key]))) : [];
  const columns = keys.filter((key) => !grouped.includes(key));

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            {rowKeys && <th scope="col">key</th>}
            {columns.map((column) => (
              <th key={column} scope="col">
                {linked(column)}
              </th>
            ))}
            {grouped.length > 0 && <th scope="col">detail</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const rest = Object.fromEntries(grouped.filter((key) => key in row).map((key) => [key, row[key]]));
            const title = rowTitle(row, columns, rowKeys?.[index], index);
            return (
              <tr key={index}>
                {rowKeys && <th scope="row">{linked(rowKeys[index])}</th>}
                {columns.map((column) => (
                  <td key={column}>
                    <Cell value={row[column]} />
                  </td>
                ))}
                {grouped.length > 0 && <td>{!isEmpty(rest) && <Grouped title={title} values={rest} />}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
