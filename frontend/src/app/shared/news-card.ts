import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { News } from '../core/models';
import { TimeAgoPipe } from './time-ago.pipe';

@Component({
  selector: 'app-news-card',
  imports: [RouterLink, TimeAgoPipe],
  template: `
    @let n = news();
    <a class="card card-hover news-card" [routerLink]="['/urbano/noticia', n.slug]" [class.large]="large()">
      <div class="cover" [style.background]="'linear-gradient(135deg,' + n.category.color + ', #1e1b24)'">
        @if (n.coverImageUrl) {
          <img [src]="n.coverImageUrl" [alt]="n.title" loading="lazy" />
        } @else {
          <span class="cover-emoji">{{ n.category.emoji ?? '📰' }}</span>
        }
        <span class="badge cover-badge" [style.background]="n.category.color" style="color:#fff">
          {{ n.category.emoji }} {{ n.category.name }}
        </span>
      </div>
      <div class="card-body">
        <h3>{{ n.title }}</h3>
        <p class="muted">{{ n.summary }}</p>
        <div class="meta small muted">
          <span>{{ n.author.name }}</span>
          <span>·</span>
          <span>{{ n.publishedAt | timeAgo }}</span>
        </div>
      </div>
    </a>
  `,
  styles: `
    .news-card { display: flex; flex-direction: column; height: 100%; }
    .card-body { display: flex; flex-direction: column; flex: 1; }
    h3 { font-family: var(--font-urbano); font-size: 1.3rem; font-weight: 600; }
    p { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; font-size: .93rem; }
    .meta { margin-top: auto; display: flex; gap: .4rem; }
    .large h3 { font-size: 1.8rem; }
  `,
})
export class NewsCard {
  readonly news = input.required<News>();
  readonly large = input(false);
}
