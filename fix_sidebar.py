import os

def replace_in_file(filepath, old_text, new_text):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if old_text in content:
        content = content.replace(old_text, new_text)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")
    else:
        print(f"No changes made to {filepath}")

base_dir = r"C:\Users\ACER\Desktop\Maff\campus-vehicle-system\src\pages"
files = ["AdminDashboard.jsx", "OfficerDashboard.jsx", "DriverDashboard.jsx", "StudentDashboard.jsx"]

for file in files:
    filepath = os.path.join(base_dir, file)
    # Revert my previous mistake if they ran it
    replace_in_file(filepath, 'w-64 bg-white dark:bg-slate-800', 'w-64 bg-white dark:bg-slate-900')
    # Make main wrapper darker
    replace_in_file(filepath, 'bg-gray-50 dark:bg-slate-900 transition-colors flex flex-col md:flex-row', 'bg-gray-50 dark:bg-slate-950 transition-colors flex flex-col md:flex-row')
    
print("Sidebar visibility fixed.")
