import os

files = [f for f in os.listdir('.') if f.endswith('.html')]
fixed = 0

for f in files:
    with open(f, 'r', encoding='utf-8') as fh:
        content = fh.read()
    
    # Target common corruption patterns from previous failed injections
    patterns = [
        'class=\\\\\"nav-auth\\\\\"',
        'class=\\\\\"hamburger\\\\\"',
        'class=\\\"nav-auth\\\"',
        'class=\\\"hamburger\\\"',
        'class=\"\"nav-auth\"\"',
        'class=\"\"hamburger\"\"'
    ]
    
    new_content = content
    for p in patterns:
        if 'nav-auth' in p:
            new_content = new_content.replace(p, 'class=\"nav-auth\"')
        if 'hamburger' in p:
            new_content = new_content.replace(p, 'class=\"hamburger\"')

    # Ensure the nav-auth container has the Join Us button if it's currently empty or broken
    # This also fixes the corrupted tag <div class=\"nav-auth\"></div>
    broken_divs = [
        '<div class=\"nav-auth\"></div>',
        '<div class=\\\"nav-auth\\\"></div>',
        '<div class=\\\\\"nav-auth\\\\\"></div>'
    ]
    
    join_us_html = '<div class=\"nav-auth\"><a href=\"register.html\" class=\"btn btn-primary small\" style=\"text-decoration:none; white-space:nowrap;\"><i class=\"fa-solid fa-user-plus\"></i> Join Us</a></div>'
    
    for bd in broken_divs:
        new_content = new_content.replace(bd, join_us_html)

    if new_content != content:
        with open(f, 'w', encoding='utf-8') as fh:
            fh.write(new_content)
        fixed += 1
        print(f'Fixed: {f}')

print(f'Successfully fixed {fixed} files.')
