<script lang="ts">
	import { resolve } from '$app/paths';
	import { cetasikas, groupOrder } from '#lib/cetasikas';
	import { confusionMatches, confusions } from '#lib/confusions';
	import FactorTiles from '#lib/components/FactorTiles.svelte';
	import { groupMeta } from '#lib/labels';
	import { matchesWords, queryWords } from '#lib/search';
	import { factorSets, presence, setOf } from '#lib/sets';
	import type { Cetasika, GroupId } from '#lib/types';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	let query = $state('');
	let group = $state<'all' | GroupId>('all');
	let onlyAlways = $state(false);

	function isGroup(value: string | null): value is GroupId {
		return value !== null && (groupOrder as string[]).includes(value);
	}

	// The page is prerendered, so the search and group live in the URL only after
	// hydration. Reading them here lets a filtered list be bookmarked or shared.
	onMount(() => {
		const params = new URLSearchParams(location.search);
		query = params.get('q') ?? '';
		const fromUrl = params.get('group');
		if (isGroup(fromUrl)) group = fromUrl;
		onlyAlways = params.get('show') === 'always';
	});

	function syncUrl() {
		const url = new URL(location.href);
		if (query.trim()) url.searchParams.set('q', query.trim());
		else url.searchParams.delete('q');
		if (group === 'all') url.searchParams.delete('group');
		else url.searchParams.set('group', group);
		if (onlyAlways) url.searchParams.set('show', 'always');
		else url.searchParams.delete('show');
		replaceState(url, page.state);
	}

	function setGroup(id: 'all' | GroupId) {
		group = id;
		syncUrl();
	}

	function clearFilters() {
		query = '';
		group = 'all';
		onlyAlways = false;
		syncUrl();
	}

	function matches(factor: Cetasika, words: string[]): boolean {
		const hay = [
			factor.pali,
			factor.gloss,
			factor.id,
			factor.range,
			setOf(factor.id).title,
			factor.example.scene,
			factor.example.read,
			factor.misread ?? '',
			...(factor.aliases ?? [])
		].join('\n');
		return matchesWords(hay, words);
	}

	const words = $derived(queryWords(query));
	const shown = $derived(
		cetasikas.filter(
			(factor) =>
				(group === 'all' || factor.group === group) &&
				(!onlyAlways || setOf(factor.id).always) &&
				matches(factor, words)
		)
	);
	const visible = $derived(new Set(shown.map((factor) => factor.id)));
	const filtered = $derived(words.length > 0 || group !== 'all' || onlyAlways);
	const related = $derived(query.trim().length < 3 ? [] : confusions.filter((item) => confusionMatches(item, query)));
	const filters = [
		{ id: 'all' as const, label: 'All', count: cetasikas.length },
		...groupOrder.map((id) => ({ id, label: groupMeta[id].label, count: groupMeta[id].count }))
	];
</script>

<svelte:head>
	<title>Cetasikas · Abhidhamma</title>
	<meta
		name="description"
		content="The 52 mental factors in sheet order, each with its pronunciation, a moment that shows it, and where it arises."
	/>
</svelte:head>

<div class="wrap page">
	<h1>The 52 mental factors</h1>
	<p class="lede">
		<em lang="pi">Cetasikas</em>, sorted by when they appear. Some are in every moment of their kind. The rest
		come and go.
	</p>
	<p><a href={resolve('/cetasikas/[slug]', { slug: 'phassa' })}>Read them one by one, in order</a></p>

	<div class="toolbar">
		<label class="search">
			<span class="visually-hidden">Search factors</span>
			<input bind:value={query} oninput={syncUrl} type="search" placeholder="Try greed, mindfulness, doubt, equanimity" />
		</label>
		<div class="filters" role="group" aria-label="Filter by group">
			{#each filters as filter (filter.id)}
				<button type="button" aria-pressed={group === filter.id} onclick={() => setGroup(filter.id)}>
					{filter.label} <span class="n">{filter.count}</span>
				</button>
			{/each}
		</div>
		<label class="only">
			<input type="checkbox" bind:checked={onlyAlways} onchange={syncUrl} />
			Show only the always-present sets (7, 4, and 19)
		</label>
	</div>

	{#if related.length > 0}
		<aside class="related-strip">
			<p>Mix-ups that match</p>
			<ul>
				{#each related as confusion (confusion.id)}
					<li><a href={resolve('/confused/[id]', { id: confusion.id })}>{confusion.title}</a></li>
				{/each}
			</ul>
		</aside>
	{/if}

	<p class="result-count">
		<span aria-live="polite">
			{shown.length} {shown.length === 1 ? 'factor' : 'factors'}{group === 'all' ? '' : ` in ${groupMeta[group].label}`}
		</span>
		{#if filtered}
			<button type="button" class="button-quiet clear" onclick={clearFilters}>Show all 52</button>
		{/if}
	</p>

	{#if shown.length === 0}
		<p>
			No factor matches{group === 'all' && !onlyAlways ? '' : ' with these filters'}. Try a plain word such as greed, mindfulness,
			or doubt. Pāli works with or without the accents.
		</p>
	{/if}

	{#each groupOrder as groupId (groupId)}
		{@const sets = factorSets.filter((set) => set.group === groupId && set.factors.some((factor) => visible.has(factor.id)))}
		{#if sets.length > 0}
			<section class="group-block" id={groupId} data-group={groupId}>
				<header>
					<h2>{groupMeta[groupId].label} <span class="count">{groupMeta[groupId].count}</span></h2>
					<p>{groupMeta[groupId].blurb}</p>
				</header>
				{#each sets as set, i (set.id)}
					{#if groupId === 'unwholesome' || groupId === 'beautiful'}
						{#if !set.always && (i === 0 || sets[i - 1].always)}
							<h3 class="sometimes">Only in some {groupId} moments</h3>
						{/if}
						<div class={['set', { always: set.always }]} id={set.id}>
							<div class="set-head">
								{#if set.always}<p class="when">{presence(set)}</p>{/if}
								<svelte:element this={set.always ? 'h3' : 'h4'}>
									{set.title}{#if set.pali}{' '}<span class="set-pali" lang="pi">{set.pali}</span>{/if}
								</svelte:element>
								<p>{set.note}</p>
							</div>
							<div><FactorTiles {set} {visible} /></div>
						</div>
					{:else}
						<div id={set.id}><FactorTiles {set} {visible} /></div>
					{/if}
				{/each}
			</section>
		{/if}
	{/each}
</div>

<style>
	.clear {
		margin-left: 0.5rem;
		padding: 0.15rem 0.6rem;
		font-size: 0.85rem;
	}
	.n {
		opacity: 0.65;
		font-size: 0.88em;
	}
	.only {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		width: fit-content;
		cursor: pointer;
	}
	.only input {
		width: 1.1rem;
		height: 1.1rem;
		accent-color: var(--accent);
	}
	.group-block {
		--c: var(--universal);
		margin-top: 2.8rem;
	}
	.group-block[data-group='occasional'] {
		--c: var(--occasional);
	}
	.group-block[data-group='unwholesome'] {
		--c: var(--unwholesome);
	}
	.group-block[data-group='beautiful'] {
		--c: var(--beautiful);
	}
	.group-block > header {
		border-top: 2px solid var(--c);
		padding-top: 0.8rem;
	}
	h2 {
		color: var(--c);
	}
	.count {
		font-weight: 500;
		opacity: 0.75;
	}
	header p {
		max-width: var(--measure);
		color: var(--muted);
	}
	h3,
	h4 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 600;
		letter-spacing: -0.01em;
		line-height: 1.25;
	}
	h3 {
		font-size: 1.4rem;
	}
	h4 {
		font-size: 1.15rem;
	}
	.sometimes {
		margin: 1.8rem 0 0.2rem;
	}
	.set-pali {
		font-size: 0.95rem;
		font-weight: 500;
		font-style: italic;
		color: var(--muted);
	}
	.set-head p {
		margin: 0.2rem 0 0;
		color: var(--muted);
		font-size: 0.95rem;
	}
	.set-head .when {
		margin: 0 0 0.1rem;
		font-weight: 600;
		color: var(--c);
	}
	.set.always {
		padding: 1.2rem 1.3rem 1.3rem;
		background: var(--bg-raised);
		border: 1px solid var(--c);
		border-radius: 1.1rem;
	}
	.set.always .set-head {
		margin-bottom: 1rem;
	}
	.set:not(.always) {
		display: grid;
		grid-template-columns: 19rem minmax(0, 1fr);
		gap: 0.7rem 1.6rem;
		align-items: start;
		padding: 1rem 0;
		border-bottom: 1px solid var(--line);
	}
	.set:not(.always):last-child {
		border-bottom: 0;
	}
	@media (max-width: 860px) {
		.set:not(.always) {
			grid-template-columns: 1fr;
		}
		.set.always {
			padding: 1rem;
		}
	}
</style>
