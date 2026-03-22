import os

files = [f for f in os.listdir('.') if f.endswith('.html')]
fixed = 0

# The condensed sleek navbar structure
new_nav_links = """
            <ul class="nav-links">
                <li><a href="index.html">Home</a></li>
                <li><a href="ai-mentor.html">AI Mentor</a></li>
                <li><a href="dashboard.html">Dashboard</a></li>
                <li class="has-dropdown">
                    <a href="#">Tools <i class="fa-solid fa-chevron-down" style="font-size: 0.7rem;"></i></a>
                    <ul class="dropdown-menu">
                        <li><a href="learning-path.html">Learning Path</a></li>
                        <li><a href="profile-analyzer.html">GFG Analyzer</a></li>
                    </ul>
                </li>
                <li><a href="events.html">Events</a></li>
                <li><a href="resources.html">Resources</a></li>
                <li class="has-dropdown">
                    <a href="#">Community <i class="fa-solid fa-chevron-down" style="font-size: 0.7rem;"></i></a>
                    <ul class="dropdown-menu">
                        <li><a href="community.html">Team Finder</a></li>
                        <li><a href="blog.html">Blog & Updates</a></li>
                        <li><a href="contact.html">Contact Us</a></li>
                    </ul>
                </li>
            </ul>
"""

for f in files:
    with open(f, 'r', encoding='utf-8') as fh:
        content = fh.read()
    
    # Locate the <ul class="nav-links">...</ul> block
    import re
    # Match the entire <ul> block including its contents
    pattern = r'<ul class="nav-links">[\s\S]*?</ul>'
    
    if re.search(pattern, content):
        new_content = re.sub(pattern, new_nav_links.strip(), content)
        
        # Also ensure 'active' class is set correctly for the current file
        # Check for link matching filename
        basename = f
        if basename == 'index.html': link_pattern = 'index.html'
        else: link_pattern = basename
        
        # Simple string replace for active class on the specific file
        new_content = new_content.replace(f'href=\"{link_pattern}\"', f'href=\"{link_pattern}\" class=\"active\"')

        if new_content != content:
            with open(f, 'w', encoding='utf-8') as fh:
                fh.write(new_content)
            fixed += 1
            print(f'Sleek Navbar Applied: {f}')

print(f'Successfully updated {fixed} files with condensed navbar.')
