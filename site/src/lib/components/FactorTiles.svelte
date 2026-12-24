<script lang="ts">
	import FactorTile from './FactorTile.svelte';
	import { sixPairs, type FactorSet } from '#lib/sets';

	type Props = {
		set: FactorSet;
		/** Ids to show; every factor in the set when omitted. */
		visible?: Set<string>;
		current?: string;
	};
	let { set, visible, current }: Props = $props();

	const show = (id: string) => !visible || visible.has(id);
	const paired = $derived(set.id === 'universal-beautiful');
	const singles = $derived((paired ? set.factors.slice(0, 7) : set.factors).filter((factor) => show(factor.id)));
	const pairs = $derived(paired ? sixPairs.filter((pair) => show(pair.kaya.id) || show(pair.citta.id)) : []);
</script>

{#if singles.length}
	{#if paired}<p class="sub"><strong>7 on their own</strong></p>{/if}
	<ul class="tiles">
		{#each singles as factor (factor.id)}
			<li><FactorTile {factor} current={current === factor.id} /></li>
		{/each}
	</ul>
{/if}
{#if pairs.length}
	<p class="sub">
		<strong>12 in six pairs.</strong> Each quality is counted twice: once for the mental factors
		(<span lang="pi">kāya</span>), once for consciousness itself (<span lang="pi">citta</span>).
	</p>
	<ul class="pairs">
		{#each pairs as pair (pair.quality)}
			<li>
				<span class="quality">{pair.quality}</span>
				{#each [{ factor: pair.kaya, gloss: 'of mental factors' }, { factor: pair.citta, gloss: 'of consciousness' }] as half (half.factor.id)}
					{#if show(half.factor.id)}
						<FactorTile factor={half.factor} gloss={half.gloss} current={current === half.factor.id} />
					{/if}
				{/each}
			</li>
		{/each}
	</ul>
{/if}

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.5rem;
	}
	.tiles {
		grid-template-columns: repeat(auto-fill, minmax(8.6rem, 1fr));
	}
	.pairs {
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 25rem), 1fr));
		gap: 0.7rem 1.4rem;
	}
	.pairs li {
		display: grid;
		grid-template-columns: 6.6rem 1fr 1fr;
		gap: 0.5rem;
		align-items: center;
	}
	.quality {
		font-weight: 600;
	}
	.sub {
		margin: 1.1rem 0 0.5rem;
		font-size: 0.95rem;
		color: var(--muted);
	}
	.sub strong {
		color: var(--ink);
	}
	.sub:first-child {
		margin-top: 0;
	}
	@media (max-width: 480px) {
		.tiles {
			grid-template-columns: 1fr 1fr;
		}
		.pairs li {
			grid-template-columns: 1fr 1fr;
		}
		.quality {
			grid-column: 1 / -1;
			margin-bottom: -0.25rem;
		}
	}
</style>
