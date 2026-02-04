import sys
import io
import requests
import pandas as pd
from PyQt5 import QtWidgets, QtCore
from PyQt5.QtWidgets import QApplication, QMainWindow, QTableWidgetItem, QFileDialog
from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
from matplotlib.figure import Figure

API_BASE = 'http://127.0.0.1:8000/api'

class LoginDialog(QtWidgets.QDialog):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Login')
        self.user = QtWidgets.QLineEdit(self)
        self.passw = QtWidgets.QLineEdit(self)
        self.passw.setEchoMode(QtWidgets.QLineEdit.Password)
        btn = QtWidgets.QPushButton('Login', self)
        layout = QtWidgets.QFormLayout(self)
        layout.addRow('Username', self.user)
        layout.addRow('Password', self.passw)
        layout.addWidget(btn)
        btn.clicked.connect(self.accept)

    def get_credentials(self):
        return self.user.text(), self.passw.text()

class DashboardWindow(QMainWindow):
    def __init__(self, username, password):
        super().__init__()
        self.username = username
        self.password = password
        self.setWindowTitle('Chemical Equipment Visualizer - Desktop')
        self.resize(900,600)
        central = QtWidgets.QWidget()
        self.setCentralWidget(central)
        layout = QtWidgets.QVBoxLayout(central)

        btn_layout = QtWidgets.QHBoxLayout()
        self.upload_btn = QtWidgets.QPushButton('Upload CSV')
        self.report_btn = QtWidgets.QPushButton('Download PDF Report')
        btn_layout.addWidget(self.upload_btn)
        btn_layout.addWidget(self.report_btn)
        layout.addLayout(btn_layout)

        self.table = QtWidgets.QTableWidget(4,2)
        self.table.setHorizontalHeaderLabels(['Metric','Value'])
        layout.addWidget(self.table)

        self.fig = Figure(figsize=(5,3))
        self.canvas = FigureCanvas(self.fig)
        layout.addWidget(self.canvas)

        self.upload_btn.clicked.connect(self.upload_csv)
        self.report_btn.clicked.connect(self.download_pdf)
        self.refresh()

    def auth(self):
        return (self.username, self.password)

    def refresh(self):
        try:
            r = requests.get(f'{API_BASE}/summary/latest/')
            r.raise_for_status()
            d = r.json()
            self.table.setItem(0,0,QTableWidgetItem('Total Records'))
            self.table.setItem(0,1,QTableWidgetItem(str(d.get('total_records'))))
            self.table.setItem(1,0,QTableWidgetItem('Avg Flowrate'))
            self.table.setItem(1,1,QTableWidgetItem(f"{d.get('avg_flowrate'):.2f}"))
            self.table.setItem(2,0,QTableWidgetItem('Avg Pressure'))
            self.table.setItem(2,1,QTableWidgetItem(f"{d.get('avg_pressure'):.2f}"))
            self.table.setItem(3,0,QTableWidgetItem('Avg Temperature'))
            self.table.setItem(3,1,QTableWidgetItem(f"{d.get('avg_temperature'):.2f}"))

            types = d.get('type_distribution', {})
            self.plot_distribution(types)
        except Exception as e:
            QtWidgets.QMessageBox.warning(self, 'Error', str(e))

    def plot_distribution(self, types):
        self.fig.clear()
        ax = self.fig.add_subplot(111)
        labels = list(types.keys())
        vals = list(types.values())
        ax.bar(labels, vals, color='tab:blue')
        ax.set_title('Type Distribution')
        self.canvas.draw()

    def upload_csv(self):
        path, _ = QFileDialog.getOpenFileName(self, 'Select CSV', '', 'CSV Files (*.csv)')
        if not path:
            return
        try:
            with open(path, 'rb') as f:
                files = {'file': f}
                r = requests.post(f'{API_BASE}/upload/', files=files, auth=self.auth())
                r.raise_for_status()
            QtWidgets.QMessageBox.information(self, 'Success', 'Upload completed')
            self.refresh()
        except Exception as e:
            QtWidgets.QMessageBox.warning(self, 'Upload failed', str(e))

    def download_pdf(self):
        try:
            r = requests.get(f'{API_BASE}/report/pdf/', auth=self.auth())
            r.raise_for_status()
            path, _ = QFileDialog.getSaveFileName(self, 'Save Report', 'report.pdf', 'PDF Files (*.pdf)')
            if path:
                with open(path, 'wb') as f:
                    f.write(r.content)
                QtWidgets.QMessageBox.information(self, 'Saved', f'Report saved to {path}')
        except Exception as e:
            QtWidgets.QMessageBox.warning(self, 'Error', str(e))

def main():
    app = QApplication(sys.argv)
    login = LoginDialog()
    if login.exec_() == QtWidgets.QDialog.Accepted:
        user, pw = login.get_credentials()
        win = DashboardWindow(user, pw)
        win.show()
        sys.exit(app.exec_())

if __name__ == '__main__':
    main()
