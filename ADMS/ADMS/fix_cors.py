import os

settings_file = 'settings.py'
with open(settings_file, 'r') as f:
    content = f.read()

if '"http://localhost:5328"' not in content:
    content = content.replace('"http://localhost:5327",', '"http://localhost:5327",\n    "http://localhost:5328",')
    with open(settings_file, 'w') as f:
        f.write(content)
