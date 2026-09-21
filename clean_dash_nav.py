import os
import re

def replace_in_file(filepath, replacements):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_content = content
    for pattern, new in replacements:
        content = re.sub(pattern, new, content)
        
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")
    else:
        print(f"No changes made to {filepath}")

base_dir = r"C:\Users\ACER\Desktop\Maff\campus-vehicle-system\src\pages"

replacements = [
    # Sidebar Nav Buttons - make them use nav-item
    (r"className=\{`w?-?full?\s*flex items-center[^`]*\$\{", 
     r"className={`nav-item ${"),
    (r"\?\s*'bg-primary-50[^']*'\s*:\s*'[^']*'\s*\}",
     r"? 'active' : '' }"),
]

files = ["AdminDashboard.jsx", "OfficerDashboard.jsx", "DriverDashboard.jsx", "StudentDashboard.jsx"]

for file in files:
    replace_in_file(os.path.join(base_dir, file), replacements)

print("Nav items cleaned up.")
