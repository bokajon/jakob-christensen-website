import test from 'node:test'
import assert from 'node:assert/strict'
import { slugify } from './slugify.mjs'

test('lower-cases and joins words', () => assert.equal(slugify('Hello World'), 'hello-world'))
test('collapses runs of separators', () => assert.equal(slugify('a  --  b'), 'a-b'))
test('trims the edges', () => assert.equal(slugify('  Hi!  '), 'hi'))
test('keeps digits', () => assert.equal(slugify('Top 10 tips'), 'top-10-tips'))
test('empty input gives empty slug', () => assert.equal(slugify('!!!'), ''))
