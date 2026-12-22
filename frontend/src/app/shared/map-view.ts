import { AfterViewInit, Component, ElementRef, OnDestroy, effect, input, model, output, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { GeoPoint } from '../core/models';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  kind: 'place' | 'event';
  emoji?: string;
}

/** Centro de Pereira. */
export const PEREIRA: GeoPoint = { lat: 4.8133, lng: -75.6961 };

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/**
 * Mapa Leaflet + OpenStreetMap (sin API key).
 * - Modo lectura: muestra marcadores y emite (markerClick).
 * - Modo selector (picker): un clic fija la ubicación en [(picked)].
 */
@Component({
  selector: 'app-map-view',
  template: `<div #host class="map-host" [style.height]="height()"></div>`,
})
export class MapView implements AfterViewInit, OnDestroy {
  readonly markers = input<MapMarker[]>([]);
  readonly center = input<GeoPoint>(PEREIRA);
  readonly zoom = input(13);
  readonly height = input('420px');
  readonly picker = input(false);
  readonly fitToMarkers = input(true);
  readonly picked = model<GeoPoint | null>(null);
  readonly markerClick = output<MapMarker>();

  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private map?: L.Map;
  private readonly layer = L.layerGroup();
  private pickMarker?: L.Marker;

  constructor() {
    effect(() => this.renderMarkers(this.markers()));
    effect(() => this.renderPick(this.picked()));
  }

  ngAfterViewInit(): void {
    const start = this.picked() ?? this.center();
    this.map = L.map(this.host().nativeElement, { scrollWheelZoom: false }).setView([start.lat, start.lng], this.zoom());
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(this.map);
    this.layer.addTo(this.map);

    if (this.picker()) {
      this.map.on('click', (e: L.LeafletMouseEvent) => {
        this.picked.set({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) });
      });
    }

    this.renderMarkers(this.markers());
    this.renderPick(this.picked());
    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private renderMarkers(markers: MapMarker[]): void {
    if (!this.map) return;
    this.layer.clearLayers();
    for (const m of markers) {
      const icon = L.divIcon({
        className: `map-pin map-pin--${m.kind}`,
        html: `<span>${m.emoji ?? (m.kind === 'place' ? '❤' : '★')}</span>`,
        iconSize: [38, 38],
        iconAnchor: [19, 38],
      });
      L.marker([m.lat, m.lng], { icon, title: m.title })
        .bindTooltip(`<strong>${escapeHtml(m.title)}</strong>${m.subtitle ? `<br>${escapeHtml(m.subtitle)}` : ''}`, {
          className: 'map-tip',
          direction: 'top',
          offset: [0, -34],
        })
        .on('click', () => this.markerClick.emit(m))
        .addTo(this.layer);
    }
    if (this.fitToMarkers() && markers.length > 1) {
      this.map.fitBounds(L.latLngBounds(markers.map((m) => [m.lat, m.lng] as L.LatLngTuple)), { padding: [40, 40], maxZoom: 14 });
    } else if (markers.length === 1) {
      this.map.setView([markers[0].lat, markers[0].lng], this.zoom());
    }
  }

  private renderPick(point: GeoPoint | null): void {
    if (!this.map || !this.picker()) return;
    if (!point) {
      this.pickMarker?.remove();
      this.pickMarker = undefined;
      return;
    }
    const icon = L.divIcon({ className: 'map-pin map-pin--pick', html: '<span>📍</span>', iconSize: [38, 38], iconAnchor: [19, 38] });
    if (this.pickMarker) this.pickMarker.setLatLng([point.lat, point.lng]);
    else this.pickMarker = L.marker([point.lat, point.lng], { icon }).addTo(this.map);
  }
}
