'use strict';

const { runInit } = require('./init');
const { listAvailableHooks, installHooks } = require('./hook-installer');
const { writeClaudeSettings, writeCursorHooks, mergeHooks } = require('./config-writer');
const { detectEnv } = require('./detect');

module.exports = { runInit, listAvailableHooks, installHooks, writeClaudeSettings, writeCursorHooks, mergeHooks, detectEnv };
