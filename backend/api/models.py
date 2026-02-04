from django.db import models
from django.utils import timezone


class EquipmentDataset(models.Model):
    uploaded_at = models.DateTimeField(auto_now_add=True)
    total_records = models.IntegerField(default=0)
    avg_flowrate = models.FloatField(default=0.0)
    avg_pressure = models.FloatField(default=0.0)
    avg_temperature = models.FloatField(default=0.0)
    type_distribution = models.JSONField(default=dict)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Keep only last 5 datasets
        qs = EquipmentDataset.objects.order_by('-uploaded_at')
        if qs.count() > 5:
            for old in qs[5:]:
                old.delete()

    def __str__(self):
        return f"Dataset {self.id} @ {self.uploaded_at}"
