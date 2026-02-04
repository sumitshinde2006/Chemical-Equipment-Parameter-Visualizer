import io
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions, authentication
from .serializers import EquipmentDatasetSerializer
from .models import EquipmentDataset
import pandas as pd
from django.utils import timezone
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

REQUIRED_COLUMNS = [
    'Equipment Name',
    'Type',
    'Flowrate',
    'Pressure',
    'Temperature',
]


class UploadCSVView(APIView):
    authentication_classes = [authentication.BasicAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, format=None):
        file = request.FILES.get('file')
        if file is None:
            return Response({'detail': 'No file provided.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            df = pd.read_csv(file)
        except Exception as e:
            return Response({'detail': 'Invalid CSV: ' + str(e)}, status=status.HTTP_400_BAD_REQUEST)
        missing = [c for c in REQUIRED_COLUMNS if c not in df.columns]
        if missing:
            return Response({'detail': f'Missing columns: {missing}'}, status=status.HTTP_400_BAD_REQUEST)
        total_records = len(df)
        avg_flowrate = float(df['Flowrate'].astype(float).mean()) if total_records else 0.0
        avg_pressure = float(df['Pressure'].astype(float).mean()) if total_records else 0.0
        avg_temperature = float(df['Temperature'].astype(float).mean()) if total_records else 0.0
        type_dist = df['Type'].value_counts().to_dict()

        dataset = EquipmentDataset.objects.create(
            total_records=total_records,
            avg_flowrate=avg_flowrate,
            avg_pressure=avg_pressure,
            avg_temperature=avg_temperature,
            type_distribution=type_dist,
        )
        serializer = EquipmentDatasetSerializer(dataset)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class LatestSummaryView(APIView):
    def get(self, request, format=None):
        latest = EquipmentDataset.objects.order_by('-uploaded_at').first()
        if not latest:
            return Response({'detail': 'No datasets found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = EquipmentDatasetSerializer(latest)
        return Response(serializer.data)


class HistoryView(APIView):
    authentication_classes = [authentication.BasicAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, format=None):
        qs = EquipmentDataset.objects.order_by('-uploaded_at')[:5]
        serializer = EquipmentDatasetSerializer(qs, many=True)
        return Response(serializer.data)


class PDFReportView(APIView):
    authentication_classes = [authentication.BasicAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, format=None):
        latest = EquipmentDataset.objects.order_by('-uploaded_at').first()
        if not latest:
            return Response({'detail': 'No datasets to report.'}, status=status.HTTP_404_NOT_FOUND)

        buffer = io.BytesIO()
        p = canvas.Canvas(buffer, pagesize=letter)
        p.setFont('Helvetica-Bold', 14)
        p.drawString(40, 750, 'Equipment Dataset Report')
        p.setFont('Helvetica', 11)
        p.drawString(40, 730, f'Uploaded at: {latest.uploaded_at}')
        p.drawString(40, 710, f'Total Records: {latest.total_records}')
        p.drawString(40, 695, f'Avg Flowrate: {latest.avg_flowrate:.2f}')
        p.drawString(40, 680, f'Avg Pressure: {latest.avg_pressure:.2f}')
        p.drawString(40, 665, f'Avg Temperature: {latest.avg_temperature:.2f}')

        p.drawString(40, 640, 'Type Distribution:')
        y = 620
        p.setFont('Helvetica', 10)
        for k, v in latest.type_distribution.items():
            p.drawString(60, y, f'{k}: {v}')
            y -= 15
            if y < 50:
                p.showPage()
                y = 750
        p.showPage()
        p.save()
        buffer.seek(0)
        return HttpResponse(buffer.getvalue(), content_type='application/pdf')
