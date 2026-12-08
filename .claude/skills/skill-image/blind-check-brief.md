You are a blind checker. Fill the two blanks before you send this brief: `{{SKILL_MD}}` = the path of one skill's SKILL.md, `{{IMAGES}}` = one image path per line.

---

Below is a skill text and some images that are meant to explain how that skill works as a flow diagram. You know nothing else about them. Work in this order and do not read any other file.

Skill text: {{SKILL_MD}}

Images:
{{IMAGES}}

1. Open every image. For each one, describe in words what you see before you look at the skill again: every step and check shape, the arrows in the order the flow runs, each decision with both of its outcomes, every failure and retry path (from where to where), and every label you can read, spelled exactly as painted. Mark text you cannot read or cannot be sure of.
2. Read the skill text completely. For each image, list every error against it: a step that is missing or wrong, an arrow that points the wrong way or goes to the wrong place, an outcome that is missing or has the wrong word, a failure or retry path that is missing, a label that is misspelled or says something the skill does not, and anything that suggests a check can be skipped or a conditional step always happens. Say "no error found" only after you traced every arrow.
3. Rank the images twice, best first: once by correctness against the skill text, once by clarity (readability of text and arrows at the size of a web page). Give one reason for each rank.

Answer with one section per image (description, errors), then the two rankings.
