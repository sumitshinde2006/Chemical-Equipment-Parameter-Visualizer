from django.urls import path
from .views import UploadCSVView, LatestSummaryView, HistoryView, PDFReportView

urlpatterns = [
    path('upload/', UploadCSVView.as_view(), name='api-upload'),
    path('summary/latest/', LatestSummaryView.as_view(), name='api-latest-summary'),
    path('history/', HistoryView.as_view(), name='api-history'),
    path('report/pdf/', PDFReportView.as_view(), name='api-report-pdf'),
]
