<script lang="ts">
	import { resolve } from '$app/paths';
	import FactorTiles from '#lib/components/FactorTiles.svelte';
	import { confusions, getConfusion } from '#lib/confusions';
	import { factorSets, getSet } from '#lib/sets';

	const universals = getSet('universals');
	const unwholesome = getSet('universal-unwholesome');
	const beautiful = getSet('universal-beautiful');
	const always = factorSets.filter((set) => set.always).reduce((n, set) => n + set.factors.length, 0);

	// What each kind of moment is guaranteed to hold. The class counts (89, 12, 59, 10) are the sheets'.
	const recipes = [
		{ name: 'Bare seeing or hearing', sets: [universals], rest: 'Nothing else. No liking, no story yet.' },
		{ name: 'An unwholesome moment', sets: [universals, unwholesome], rest: 'Then greed, hatred, or doubt may set its character.' },
		{ name: 'A beautiful moment', sets: [universals, beautiful], rest: 'Then compassion, restraint, or wisdom may join.' }
	];

	const featured = ['attention-perception-mindfulness', 'shame-and-fear', 'neutral-and-equanimity'].map((id) => {
		const confusion = getConfusion(id);
		if (!confusion) throw new Error(`Missing featured mix-up ${id}`);
		return confusion;
	});
</script>

<svelte:head>
	<title>Abhidhamma</title>
	<meta
		name="description"
		content="The 52 mental factors of Theravāda Abhidhamma, sorted by when they appear: the 7 universals, the 4 universal unwholesome, the 19 universal beautiful, and the rest."
	/>
</svelte:head>

<div class="wrap page">
	<section class="hero">
		<h1>What is a moment of mind made of?</h1>
		<p class="lede">
			The Abhidhamma splits experience into single moments of knowing, called <em lang="pi">cittas</em>. Each
			one comes with a team of mental factors, called <em lang="pi">cetasikas</em>. There are 52 in all, and a
			few rules decide which ones show up.
		</p>
		<div class="hero-actions">
			<a class="button" href={resolve('/cetasikas')}>See all 52 factors</a>
			<a class="button button-quiet" href={resolve('/find')}>Look at a moment I had</a>
		</div>
	</section>

	<section aria-labelledby="recipes">
		<h2 id="recipes">Start with what is always there</h2>
		<p class="intro">
			{always} of the 52 come in three fixed sets. Learn these and you know the core of any moment.
		</p>
		<ul class="recipes">
			{#each recipes as recipe (recipe.name)}
				<li>
					<h3>{recipe.name}</h3>
					<p class="sum">
						{#each recipe.sets as set, i (set.id)}
							{#if i > 0}<span class="plus">+</span>{/if}
							<a href="#{set.id}" data-group={set.group}>
								<strong>{set.factors.length}</strong>
								{set.group === 'universal' ? 'universals' : `universal ${set.group}`}
							</a>
						{/each}
					</p>
					<p class="rest">{recipe.rest}</p>
				</li>
			{/each}
		</ul>
		<p class="caption">
			The six occasionals, such as energy and rapture, can join either kind. Unwholesome and beautiful factors
			never share a moment.
		</p>
	</section>

	{#each [universals, unwholesome, beautiful] as set (set.id)}
		<section class="set" id={set.id} data-group={set.group} aria-labelledby="{set.id}-title">
			<h2 id="{set.id}-title">{set.title}</h2>
			<p class="intro">{set.note}</p>
			<FactorTiles {set} />
		</section>
	{/each}

	<section class="rest-of">
		<h2>The other {52 - always} only appear sometimes</h2>
		<p class="intro">
			Six occasionals, ten more unwholesome factors such as greed, envy, and doubt, and six more beautiful ones
			such as compassion and wisdom.
		</p>
		<p><a class="button button-quiet" href={resolve('/cetasikas')}>See when each one appears</a></p>
	</section>

	<section>
		<h2>Then go further</h2>
		<div class="cards three">
			<a class="info-card" href={resolve('/find')}>
				<h3>Name a moment</h3>
				<p>Answer a few plain questions about something you felt and find which citta it was.</p>
			</a>
			<a class="info-card" href={resolve('/combinations')}>
				<h3>Explore combinations</h3>
				<p>Pick any of the 89 cittas and see which factors it must, may, and cannot have.</p>
			</a>
			<a class="info-card" href={resolve('/pronounce')}>
				<h3>Say the names</h3>
				<p>Syllables and stress for every Pāli name, with a rough voice to follow.</p>
			</a>
		</div>
	</section>

	<section>
		<h2>Easy to mix up</h2>
		<div class="cards three">
			{#each featured as confusion (confusion.id)}
				<a class="info-card" href={resolve('/confused/[id]', { id: confusion.id })}>
					<h3>{confusion.title}</h3>
					<p>{confusion.lede}</p>
				</a>
			{/each}
		</div>
		<p class="after"><a href={resolve('/confused')}>All {confusions.length} mix-ups</a></p>
	</section>
</div>

<style>
	.hero h1 {
		max-width: 16ch;
	}
	.hero-actions {
		margin-top: 1.3rem;
	}
	.intro {
		max-width: var(--measure);
		color: var(--muted);
	}
	.recipes {
		list-style: none;
		margin: 1rem 0;
		padding: 0;
		border-top: 1px solid var(--line);
	}
	.recipes li {
		display: grid;
		grid-template-columns: 15rem minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 0.3rem 1.2rem;
		align-items: center;
		padding: 0.8rem 0;
		border-bottom: 1px solid var(--line);
	}
	.recipes h3,
	.recipes p {
		margin: 0;
	}
	.sum {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}
	.sum a {
		padding: 0.3rem 0.75rem;
		border-radius: 0.65rem;
		text-decoration: none;
		background: var(--universal-soft);
		color: var(--universal);
	}
	.sum a:hover {
		text-decoration: underline;
	}
	.sum a[data-group='unwholesome'] {
		background: var(--unwholesome-soft);
		color: var(--unwholesome);
	}
	.sum a[data-group='beautiful'] {
		background: var(--beautiful-soft);
		color: var(--beautiful);
	}
	.sum strong {
		font-family: var(--serif);
		font-size: 1.3rem;
	}
	.plus,
	.rest {
		color: var(--muted);
	}
	.info-card p {
		margin: 0;
	}
	.after {
		margin-top: 1rem;
	}
	@media (max-width: 860px) {
		.recipes li {
			grid-template-columns: 1fr;
		}
	}
</style>
