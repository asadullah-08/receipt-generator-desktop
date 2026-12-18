# Receipt Generator (Desktop)

A Windows desktop receipt generator for both general business payments and school fees. It works offline and stores receipts/settings locally on the computer.

## Included
- Business and school-fees receipt modes
- Automatic receipt numbers (editable)
- Customer/student name, phone, address/class, date
- Multiple line items, quantity, unit price and automatic totals
- Cash, bank transfer, POS, cheque and other payment methods
- Transaction reference and notes
- Live receipt preview
- Save, edit, search and delete receipt history
- Print receipts and save directly to PDF
- Business/school name, contact details and footer settings
- Local JSON storage in the Electron app's user-data folder

## Requirements
Install Node.js LTS on Windows: https://nodejs.org/

## Run in development
1. Extract this project folder.
2. Open the folder in VS Code.
3. Open Terminal in the folder (the one containing `package.json`).
4. Run:
   ```bash
   npm install
   npm run dev
   ```

## Build the Windows installer
Run:
```bash
npm install
npm run dist
```
The installer will be created inside the `release` folder.

## Notes
- PDF export uses the desktop Save dialog and creates a PDF from the receipt preview.
- Receipts are stored locally on the computer; this starter does not sync between computers.
- Add your actual business or school name and contact details from **Settings**.
