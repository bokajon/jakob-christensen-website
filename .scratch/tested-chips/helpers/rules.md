# Rules

3. **Give helpers the cheapest model that works.** When you start a helper agent, set its model explicitly and use the cheapest model that can do the job, escalating only when it cannot. For example Haiku (small) for search and reading, Sonnet (mid-size) at medium effort for building from a clear brief, the largest model for design and coordination. Say the model and the number of helpers before starting them, because each helper has its own context. In Claude Code, the environment variable `CLAUDE_CODE_SUBAGENT_MODEL` (set it in your shell or under `env` in your settings file) sets the model a helper gets when nothing else names one.

4. **Search first, then call helpers.** Search yourself first. Start helpers only for what your search did not find, and have them report paths and line numbers.
