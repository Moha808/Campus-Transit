import os
import re

filepath = r"C:\Users\ACER\Desktop\Maff\campus-vehicle-system\src\pages\Register.jsx"

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Student
content = content.replace(
    '<input required type="text" value={studentName} onChange={e => setStudentName(e.target.value)} className={inputCls} />',
    '<input required type="text" value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="e.g. John Doe" className={inputCls} />'
)
content = content.replace(
    '<input required type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} />',
    '<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your.name@student.edu" className={inputCls} />'
)
content = content.replace(
    '<input required type={showPass ? \'text\' : \'password\'} value={password} onChange={e => setPassword(e.target.value)} className={`${inputCls} pr-9`} />',
    '<input required type={showPass ? \'text\' : \'password\'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a secure password" className={`${inputCls} pr-9`} />'
)
content = content.replace(
    '<input required type="text" value={matric} onChange={e => setMatric(e.target.value)} className={inputCls} />',
    '<input required type="text" value={matric} onChange={e => setMatric(e.target.value)} placeholder="e.g. ENG/2019/001" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={department} onChange={e => setDepartment(e.target.value)} className={inputCls} />',
    '<input required type="text" value={department} onChange={e => setDepartment(e.target.value)} placeholder="e.g. Computer Science" className={inputCls} />'
)

# Driver
content = content.replace(
    '<input required type="text" value={driverData.surname} onChange={e => dd(\'surname\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={driverData.surname} onChange={e => dd(\'surname\', e.target.value)} placeholder="e.g. Smith" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={driverData.firstName} onChange={e => dd(\'firstName\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={driverData.firstName} onChange={e => dd(\'firstName\', e.target.value)} placeholder="e.g. John" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={driverData.stateOfOrigin} onChange={e => dd(\'stateOfOrigin\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={driverData.stateOfOrigin} onChange={e => dd(\'stateOfOrigin\', e.target.value)} placeholder="e.g. Lagos" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={driverData.contactAddress} onChange={e => dd(\'contactAddress\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={driverData.contactAddress} onChange={e => dd(\'contactAddress\', e.target.value)} placeholder="e.g. 123 Campus Road" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={driverData.phone} onChange={e => dd(\'phone\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={driverData.phone} onChange={e => dd(\'phone\', e.target.value)} placeholder="e.g. 08012345678" className={inputCls} />'
)
content = content.replace(
    '<input required type={showDPass ? \'text\' : \'password\'} value={password} onChange={e => setPassword(e.target.value)} className={`${inputCls} pr-9`} />',
    '<input required type={showDPass ? \'text\' : \'password\'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a secure password" className={`${inputCls} pr-9`} />'
)
content = content.replace(
    '<input required type="text" value={vehicleData.engineNo} onChange={e => vd(\'engineNo\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={vehicleData.engineNo} onChange={e => vd(\'engineNo\', e.target.value)} placeholder="e.g. 1TR-123456" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={vehicleData.chassisNo} onChange={e => vd(\'chassisNo\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={vehicleData.chassisNo} onChange={e => vd(\'chassisNo\', e.target.value)} placeholder="e.g. JT123456789" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={ownerData.ownerName} onChange={e => od(\'ownerName\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={ownerData.ownerName} onChange={e => od(\'ownerName\', e.target.value)} placeholder="e.g. Jane Doe" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={ownerData.ownerAddress} onChange={e => od(\'ownerAddress\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={ownerData.ownerAddress} onChange={e => od(\'ownerAddress\', e.target.value)} placeholder="e.g. 456 Owner Ave" className={inputCls} />'
)
content = content.replace(
    '<input required type="text" value={ownerData.ownerPhone} onChange={e => od(\'ownerPhone\', e.target.value)} className={inputCls} />',
    '<input required type="text" value={ownerData.ownerPhone} onChange={e => od(\'ownerPhone\', e.target.value)} placeholder="e.g. 08123456789" className={inputCls} />'
)


with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated Register.jsx with placeholders.")
