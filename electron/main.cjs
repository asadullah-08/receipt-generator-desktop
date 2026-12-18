const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

function dataFile() {
  return path.join(app.getPath('userData'), 'receipt-data.json');
}
function readData() {
  try { return JSON.parse(fs.readFileSync(dataFile(), 'utf8')); }
  catch { return { receipts: [], settings: {} }; }
}
function writeData(data) {
  fs.writeFileSync(dataFile(), JSON.stringify(data, null, 2), 'utf8');
  return true;
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1360, height: 900, minWidth: 960, minHeight: 680,
    backgroundColor: '#f5f7fb',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false }
  });
  if (app.isPackaged) win.loadFile(path.join(__dirname, '../dist/index.html'));
  else win.loadURL('http://127.0.0.1:5173');
}
app.whenReady().then(() => {
  ipcMain.handle('data:read', () => readData());
  ipcMain.handle('data:write', (_event, data) => writeData(data));
  ipcMain.handle('receipt:pdf', async (event, suggestedName) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const { filePath, canceled } = await dialog.showSaveDialog(win, {
      title: 'Save receipt as PDF', defaultPath: `${suggestedName || 'receipt'}.pdf`,
      filters: [{ name: 'PDF Document', extensions: ['pdf'] }]
    });
    if (canceled || !filePath) return { canceled: true };
    const pdf = await win.webContents.printToPDF({ printBackground: true, pageSize: 'A4', margins: { top: 0.25, bottom: 0.25, left: 0.25, right: 0.25 } });
    fs.writeFileSync(filePath, pdf);
    return { canceled: false, filePath };
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });