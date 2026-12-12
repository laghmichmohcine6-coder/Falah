import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  parseJson,
  requireCondition,
  safeTextTree,
  stableJson,
} from './safety.ts';

type Schema = {
  $ref?: string;
  $defs?: Record<string, Schema>;
  oneOf?: Schema[];
  type?: string | string[];
  const?: unknown;
  enum?: unknown[];
  required?: string[];
  properties?: Record<string, Schema>;
  additionalProperties?: boolean | Schema;
  items?: Schema;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  minimum?: number;
  maximum?: number;
};
const directory = fileURLToPath(new URL('../schemas/', import.meta.url));

// Deliberately bounded implementation of the exact JSON Schema vocabulary used here.
// No remote refs, coercion, defaults, code generation, or imported executable schemas.
export function validateSchema(
  input: unknown,
  name: 'registry' | 'dataset',
): void {
  const root = parseJson(
    readFileSync(`${directory}/${name}.schema.json`, 'utf8'),
  ) as Schema;
  function errors(
    value: unknown,
    schema: Schema,
    location: string,
    depth: number,
  ): string[] {
    if (depth > 80) return [`${location}:depth`];
    if (schema.$ref) {
      requireCondition(
        schema.$ref.startsWith('#/$defs/'),
        'UNSUPPORTED_SCHEMA_REF',
      );
      const target = root.$defs?.[schema.$ref.slice(8)];
      requireCondition(target, 'UNKNOWN_SCHEMA_REF');
      return errors(value, target, location, depth + 1);
    }
    if (schema.oneOf) {
      const matches = schema.oneOf.filter(
        (option) => errors(value, option, location, depth + 1).length === 0,
      );
      return matches.length === 1 ? [] : [`${location}:oneOf`];
    }
    const out: string[] = [];
    if ('const' in schema && stableJson(value) !== stableJson(schema.const))
      out.push(`${location}:const`);
    if (
      schema.enum &&
      !schema.enum.some((item) => stableJson(item) === stableJson(value))
    )
      out.push(`${location}:enum`);
    const type =
      value === null
        ? 'null'
        : Array.isArray(value)
          ? 'array'
          : typeof value === 'object'
            ? 'object'
            : typeof value;
    if (
      schema.type &&
      !(Array.isArray(schema.type) ? schema.type : [schema.type]).some(
        (t) =>
          t === type ||
          (t === 'integer' &&
            typeof value === 'number' &&
            Number.isSafeInteger(value)),
      )
    )
      return [...out, `${location}:type`];
    if (typeof value === 'string') {
      if (
        schema.minLength !== undefined &&
        [...value].length < schema.minLength
      )
        out.push(`${location}:minLength`);
      if (
        schema.maxLength !== undefined &&
        [...value].length > schema.maxLength
      )
        out.push(`${location}:maxLength`);
      if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value))
        out.push(`${location}:pattern`);
      if (
        schema.format === 'date' &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
          Number.isNaN(Date.parse(value)) ||
          new Date(value).toISOString().slice(0, 10) !== value)
      )
        out.push(`${location}:date`);
      if (schema.format === 'uri') {
        try {
          const url = new URL(value);
          if (url.protocol !== 'https:' || url.username || url.password)
            out.push(`${location}:https`);
        } catch {
          out.push(`${location}:uri`);
        }
      }
    }
    if (
      typeof value === 'number' &&
      (!Number.isFinite(value) ||
        (schema.minimum !== undefined && value < schema.minimum) ||
        (schema.maximum !== undefined && value > schema.maximum))
    )
      out.push(`${location}:range`);
    if (Array.isArray(value)) {
      if (schema.minItems !== undefined && value.length < schema.minItems)
        out.push(`${location}:minItems`);
      if (schema.maxItems !== undefined && value.length > schema.maxItems)
        out.push(`${location}:maxItems`);
      if (
        schema.uniqueItems &&
        new Set(value.map(stableJson)).size !== value.length
      )
        out.push(`${location}:uniqueItems`);
      if (schema.items)
        value.forEach((child, index) =>
          out.push(
            ...errors(child, schema.items!, `${location}[${index}]`, depth + 1),
          ),
        );
    }
    if (type === 'object') {
      const object = value as Record<string, unknown>;
      for (const key of schema.required ?? [])
        if (!Object.hasOwn(object, key))
          out.push(`${location}.${key}:required`);
      for (const [key, child] of Object.entries(object)) {
        if (schema.properties?.[key])
          out.push(
            ...errors(
              child,
              schema.properties[key],
              `${location}.${key}`,
              depth + 1,
            ),
          );
        else if (schema.additionalProperties === false)
          out.push(`${location}.${key}:unknown`);
        else if (typeof schema.additionalProperties === 'object')
          out.push(
            ...errors(
              child,
              schema.additionalProperties,
              `${location}.${key}`,
              depth + 1,
            ),
          );
      }
    }
    return out;
  }
  safeTextTree(input);
  const failures = errors(input, root, '$', 0);
  requireCondition(
    failures.length === 0,
    'SCHEMA_INVALID',
    failures.slice(0, 8).join(', '),
  );
}
