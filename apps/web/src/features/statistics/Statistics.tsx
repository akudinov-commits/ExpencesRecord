import { displayAmount } from '../../ui/displayAmount.js';
import { LabeledPie } from './LabeledPie.js';
import { useEffect, useRef, useState } from 'react';
import { readStatistics } from '../../api/statistics.js';
import type { StatisticsResponse } from '../../api/statistics.js';
import { Button, Card, Field, IconButton, Notice, Select, Status } from '../../ui/components.js';

const months = Array.from({ length: 12 }, (_, index) =>
  new Date(2020, index, 1).toLocaleString('en-GB', { month: 'long' }));

function money(value: number | null, currency: string) {
  if (value === null) return 'Unavailable';
  const formatted = displayAmount(value);
  return `${formatted} ${currency}`;
}

function pointLabel(key: string, annual: boolean) {
  const parts = key.split('-').map(Number);
  const month = months[(parts[1] ?? 1) - 1]?.slice(0, 3) ?? key;
  return annual ? month : `${parts[2]} ${month}`;
}

export function Statistics({ onBack }: { onBack: () => void }) {
  const [today] = useState(() => new Date());
  const [view, setView] = useState<'time' | 'category'>('time');
  const [timeCurrency, setTimeCurrency] = useState<'base' | 'CHF'>('base');
  const [categoryCurrency, setCategoryCurrency] = useState<'base' | 'CHF'>('base');
  const [sortOrder, setSortOrder] = useState<'highest' | 'lowest'>('highest');
  const [year, setYear] = useState(today.getFullYear());
  const [period, setPeriod] = useState(String(today.getMonth() + 1).padStart(2, '0'));
  const [result, setResult] = useState<StatisticsResponse | null>(null);
  const [years, setYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    setResult(null);
    setSelected(0);
    void readStatistics(year, period, view).then(value => {
      if (!active) return;
      setLoading(false);
      if (!value) { setFailed(true); return; }
      setYears(value.availableYears);
      setResult(value);
    });
    return () => { active = false; };
  }, [year, period, view, attempt]);

  useEffect(() => { setCategoryCurrency('base'); setTimeCurrency('base'); }, [year, period, view]);

  const annual = period === 'year';
  const data = result?.data && 'points' in result.data ? result.data : null;
  const categoryData = result?.data && 'categories' in result.data ? result.data : null;
  const hasCategoryChf = annual && categoryData?.currency !== 'CHF' && (categoryData?.categories.some(item => typeof item.chfAmount === 'number') ?? false);
  const showCategoryChf = hasCategoryChf && categoryCurrency === 'CHF';
  const palette = ['#168b83', '#3c77b4', '#c37a46', '#9871b1', '#6b9b50', '#cf6877', '#4c99a5', '#b29a4a', '#6685a0', '#a37663', '#888ab5', '#7d9f80', '#bc8b9b', '#678f8b', '#b87a5e', '#8a7795', '#9b9d58', '#6b91b8', '#bc906a', '#729c9f'] as const;
  const sortedCategories = (categoryData?.categories ?? []).map((item, index) => ({ item, index }))
    .sort((a, b) => {
      if (a.item.amount === null) return b.item.amount === null ? a.index - b.index : 1;
      if (b.item.amount === null) return -1;
      if (a.item.amount === b.item.amount) return a.index - b.index;
      const ascending = a.item.amount < b.item.amount ? -1 : 1;
      return sortOrder === 'lowest' ? ascending : -ascending;
    });
  const positive = categoryData?.categories.map(item => Math.max(0, item.amount ?? 0)) ?? [];
  const largest = Math.max(0, ...positive);
  const scaled = positive.map(value => largest ? value / largest : 0);
  const sum = scaled.reduce((a, b) => a + b, 0);
  let position = 0;
  const slices = scaled.flatMap((value, index) => {
    if (!value || !sum) return [];
    const start = position; position += value / sum * 100;
    return [{ label: categoryData!.categories[index]!.label, start, end: position, color: palette[index % palette.length] ?? palette[0] }];
  });
  const hasTimeChf = annual && data?.currency !== 'CHF' && (data?.chfPoints?.some(item => typeof item.amount === 'number') ?? false);
  const showTimeChf = hasTimeChf && timeCurrency === 'CHF';
  const chartCurrency = showTimeChf ? 'CHF' : data?.currency ?? '';
  const points = (showTimeChf ? data?.chfPoints : data?.points) ?? [];
  const max = Math.max(0, ...points.map(point => point.amount ?? 0));
  const min = Math.min(0, ...points.map(point => point.amount ?? 0));
  const span = max - min || 1;
  const baseline = max / span * 100;
  const point = points[selected];
  const showYear = years.length > 1 || years.length > 0 && !years.includes(today.getFullYear());
  const chartTitle = annual ? 'Spending by month' : 'Spending by day';

  return <section className="expense-content statistics" aria-label="Statistics">
    <Button variant="quiet" onClick={onBack}><span aria-hidden="true">←</span>Back</Button>
    <h2 ref={heading} tabIndex={-1}>Statistics</h2>
    <div className="statistics-selectors">
    <Field id="statistics-view" label="View">{control =>
      <Select {...control} value={view} onChange={event => setView(event.target.value === 'category' ? 'category' : 'time')}>
        <option value="time">Over time</option><option value="category">By category</option>
      </Select>
    }</Field>
    <Field id="statistics-period" label="Period">{control =>
      <Select {...control} value={period} onChange={event => setPeriod(event.target.value)}>
        {months.map((month, index) => <option key={month} value={String(index + 1).padStart(2, '0')}>{month}</option>)}
        <option value="year">Year total</option>
      </Select>
    }</Field>
    </div>
    {showYear && <Field id="statistics-year" label="Year">{control =>
      <Select {...control} value={year} onChange={event => setYear(Number(event.target.value))}>
        {!years.includes(year) && <option value={year}>{year}</option>}
        {years.map(value => <option key={value} value={value}>{value}</option>)}
      </Select>
    }</Field>}
    {view === 'category' ? <section className="statistics-categories" aria-label="Spending by category">
      <h3>Spending by category</h3>
      {loading ? <Status busy>Loading categories…</Status> : failed ? <>
        <Notice tone="error" occurrence={attempt}>Could not load categories. Try again.</Notice>
        <Button variant="quiet" onClick={() => setAttempt(value => value + 1)}>Retry</Button>
      </> : !categoryData ? <Notice occurrence={`${year}:${period}:${view}`}>No categories available</Notice> : <>
        {slices.length ? <LabeledPie slices={slices} background={`conic-gradient(${slices.map(slice => `${slice.color} ${slice.start}% ${slice.end}%`).join(', ')})`} /> : <Notice occurrence={`${year}:${period}:${view}:empty`}>No positive category amounts</Notice>}
        {hasCategoryChf && <><Field id="statistics-currency" label="Currency">{control =>
          <Select {...control} value={showCategoryChf ? 'CHF' : categoryData.currency} onChange={event => setCategoryCurrency(event.target.value === 'CHF' ? 'CHF' : 'base')}>
            <option value={categoryData.currency}>{categoryData.currency}</option><option value="CHF">CHF</option>
          </Select>
        }</Field><p className="u-help">CHF equivalents use the annual summary rate.</p></>}
        <Field id="statistics-sort" label="Sort by amount">{control =>
          <Select {...control} value={sortOrder} onChange={event => setSortOrder(event.target.value === 'lowest' ? 'lowest' : 'highest')}>
            <option value="highest">Highest first</option>
            <option value="lowest">Lowest first</option>
          </Select>
        }</Field>
        <ul className="statistics-category-list">{sortedCategories.map(({ item, index }) => <li key={index}>
          <span className="statistics-category-label"><span aria-hidden="true" className="statistics-category-swatch" style={{ backgroundColor: palette[index % palette.length] }} />{item.label}</span>
          <span>{money(showCategoryChf ? item.chfAmount ?? null : item.amount, showCategoryChf ? 'CHF' : categoryData.currency)}</span>
        </li>)}</ul>
      </>}
    </section> : <><Card className="statistics-total">
      <h3>{annual ? 'Year total' : 'Month total'}</h3>
      {loading ? <Status busy>Loading totals…</Status> : failed ? <>
        <Notice tone="error" occurrence={attempt}>Could not load totals. Try again.</Notice>
        <Button variant="quiet" onClick={() => setAttempt(value => value + 1)}>Retry</Button>
      </> : !data ? <Notice occurrence={`${year}:${period}`}>No totals available</Notice> :
        <><p className="statistics-headline">{money(showTimeChf ? data.chf?.total ?? null : data.total, chartCurrency)}</p>{data.chf && <>
          {!showTimeChf && <p className="u-help">{data.chf.total === null ? 'CHF unavailable' : money(data.chf.total, 'CHF')}</p>}
          {annual && data.chf.core !== undefined && <p className="u-help">Core spending: {money(data.chf.core, 'CHF')}</p>}
          {annual && data.chf.ticketsAndHotels !== undefined && <p className="u-help">Tickets and hotels: {money(data.chf.ticketsAndHotels, 'CHF')}</p>}
          <p className="u-help">{annual ? 'Uses the year-summary rate, so the annual amount can differ from the sum of monthly CHF amounts.' : 'Uses the monthly rate and excludes any adjustment.'}</p>
        </>}</>}
    </Card>
    {data && <>
      <section className="statistics-chart" aria-label={chartTitle}>
        <h3>{chartTitle}</h3>
        {hasTimeChf && <Field id="statistics-time-currency" label="Currency">{control =>
          <Select {...control} value={showTimeChf ? 'CHF' : data.currency} onChange={event => setTimeCurrency(event.target.value === 'CHF' ? 'CHF' : 'base')}>
            <option value={data.currency}>{data.currency}</option><option value="CHF">CHF</option>
          </Select>
        }</Field>}
        <div className="statistics-plot">
          <div className="statistics-baseline" style={{ top: `${baseline}%` }} />
          {points.map((item, index) => {
            const value = item.amount;
            const height = value === null ? 0 : Math.abs(value) / span * 100;
            const top = value !== null && value > 0 ? baseline - height : baseline;
            return <button key={item.key} type="button" className="statistics-bar-button"
              aria-label={`${pointLabel(item.key, annual)} · ${money(value, chartCurrency)}`}
              aria-pressed={index === selected} onClick={() => setSelected(index)}>
              {value !== null && <span className="statistics-bar" style={{ top: `${top}%`, height: value === 0 ? '2px' : `${height}%` }} />}
            </button>;
          })}
        </div>
        <div className="statistics-axis" aria-hidden="true">
          {points.filter((_, index) => index === 0 || index === points.length - 1 || index === Math.floor((points.length - 1) / 2))
            .map(item => <span key={item.key}>{pointLabel(item.key, annual)}</span>)}
        </div>
        {point && <div className="statistics-selection">
          <IconButton label="Previous point" disabled={selected === 0} onClick={() => setSelected(value => value - 1)}><span aria-hidden="true">‹</span></IconButton>
          <p aria-live="polite">{pointLabel(point.key, annual)} · {money(point.amount, chartCurrency)}</p>
          <IconButton label="Next point" disabled={selected === points.length - 1} onClick={() => setSelected(value => value + 1)}><span aria-hidden="true">›</span></IconButton>
        </div>}
      </section>
      {!annual && <p className="u-help">The monthly formula can differ from the sum of the daily bars.</p>}
    </>}
    </>}
  </section>;
}
