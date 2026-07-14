import { describe, it, expect } from 'vitest';
import { extractJson, sanitizeJson, safeJsonParse } from './api';

describe('JSON Utilities', () => {
  describe('extractJson', () => {
    it('should extract JSON from markdown code blocks', () => {
      const input = "Here is your JSON:\n```json\n{\"test\": 123}\n```";
      expect(extractJson(input)).toBe('{"test": 123}');
    });

    it('should extract raw JSON objects embedded in text', () => {
      const input = "Here is the response: {\"hello\": \"world\", \"profile\": {}} . Have a good day.";
      expect(extractJson(input)).toBe('{"hello": "world", "profile": {}}');
    });

    it('should return empty string for empty input', () => {
      expect(extractJson('')).toBe('');
    });
  });

  describe('sanitizeJson', () => {
    it('should remove trailing commas', () => {
      const input = '{"test": 123, }';
      expect(sanitizeJson(input)).toBe('{"test": 123}');
    });

    it('should fix invalid escapes', () => {
      const input = '{"test": "hello \\. world"}';
      expect(sanitizeJson(input)).toBe('{"test": "hello . world"}');
    });

    it('should keep valid escapes', () => {
      const input = '{"test": "hello \\n world"}';
      expect(sanitizeJson(input)).toBe('{"test": "hello \\n world"}');
    });
  });

  describe('safeJsonParse', () => {
    it('should parse valid JSON', () => {
      const input = '{"test": 123}';
      expect(safeJsonParse(input)).toEqual({ test: 123 });
    });

    it('should recover from unescaped newlines in strings', () => {
      const input = '{"test": "hello\nworld"}';
      expect(safeJsonParse(input)).toEqual({ test: "hello\nworld" });
    });

    it('should throw error for completely invalid JSON', () => {
      const input = '{"test": ';
      expect(() => safeJsonParse(input)).toThrow(/Failed to parse JSON response/);
    });
  });
});
