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
    # Emojis
    (r"👋 Welcome", "Welcome"),
    (r"Welcome back, 👋", "Welcome back,"),
    (r"Welcome, 👋", "Welcome,"),
    (r"👋", ""),
    
    # Border radius
    (r"rounded-2xl", "rounded-lg"),
    (r"rounded-3xl", "rounded-lg"),
    (r"rounded-xl", "rounded-md"),
    
    # Shadows
    (r"shadow-2xl\s*shadow-primary-500/40", "shadow-sm"),
    (r"shadow-xl\s*shadow-primary-500/30", "shadow-sm"),
    (r"shadow-2xl", "shadow-sm"),
    (r"shadow-xl", "shadow-sm"),
    (r"shadow-lg\s*shadow-primary-500/20", "shadow-sm"),
    (r"shadow-lg", "shadow-sm"),
    
    # Hover animations
    (r"hover:-translate-y-1\s*", ""),
    (r"hover:-translate-y-0.5\s*", ""),
    (r"group-hover:-translate-y-2\s*", ""),
    
    # Gradients and blurs
    (r"bg-clip-text\s*bg-gradient-to-r\s*[a-zA-Z0-9-]*", ""),
    (r"backdrop-blur-sm", ""),
    (r"backdrop-blur-md", ""),
    (r"blur-3xl", ""),
    
    # Animations
    (r"animate-fade-in-up", ""),
    (r"animate-bounce", ""),
    
    # Nav links cleanup
    (r"className=\{`flex items-center gap-[0-9]+ px-[0-9]+ py-[0-9.]+ rounded-[a-z]+ text-sm font-semibold transition-[a-z\s0-9-]*\$\{", 
     r"className={`nav-item ${"),
     
    (r"className=\{`w-full flex items-center gap-[0-9]+ px-[0-9]+ py-[0-9.]+ rounded-[a-z]+ text-sm font-semibold transition-[a-z\s0-9-]*\$\{", 
     r"className={`nav-item ${"),
     
    (r"\?\s*'bg-primary-50 text-primary-600(?: shadow-sm)? dark:bg-primary-900/20 dark:text-primary-400'\s*:\s*'[^']*'\s*\}",
     r"? 'active' : '' }"),
]

files = ["AdminDashboard.jsx", "OfficerDashboard.jsx", "DriverDashboard.jsx", "StudentDashboard.jsx"]

for file in files:
    replace_in_file(os.path.join(base_dir, file), replacements)

# Specific fixes for DriverDashboard
driver_dash = os.path.join(base_dir, "DriverDashboard.jsx")
with open(driver_dash, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("bg-[#0C1226] text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-black transition-colors shadow-sm", "bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-md")
content = content.replace("border-gray-200 dark:border-slate-700 hover:border-primary-500", "border-gray-200 dark:border-slate-700")

with open(driver_dash, 'w', encoding='utf-8') as f:
    f.write(content)
print("Applied specific fixes for DriverDashboard.jsx")
