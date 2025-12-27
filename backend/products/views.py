from rest_framework import viewsets, filters # 👈 'filters' import kiya
from .models import Product
from .serializers import ProductSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer

    # 👇 SEARCH KA JADOO YAHAN HAI
    filter_backends = [filters.SearchFilter]
    
    # Hum chahte hain ke Name aur Description dono mein search ho
    search_fields = ['name', 'description']