<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { factorsIn, feelingLabel, fullLabel, jatiLabel, maxTogether, planeLabel, vkPlain } from '#lib/combinations';
	import { questions, reachable, unreachable, UNSURE, walk, type Answers, type Question } from '#lib/finder';
	import type { CittaRow } from '#lib/types';

	let answers = $state.raw<Answers>({});
	let announce = $state('');

	const flow = $derived(walk(answers));
	const result = $derived(flow.done && flow.pool.length === 1 ? flow.pool[0] : undefined);
	// Questions left open that still split what remains, with what would settle each.
	const open = $derived(
		flow.done && !result
			? flow.steps
					.filter((s) => s.answer === UNSURE)
					.filter((s) => s.options.filter((o) => flow.pool.some((c) => s.question.applies(c) && o.test(c))).length > 1)
			: []
	);

	const order = questions.map((q) => q.id);
	/** Answers before `id`, so changing an earlier answer re-asks everything after it. */
	const before = (id: string) => Object.fromEntries(Object.entries(answers).filter(([k]) => order.indexOf(k) < order.indexOf(id)));

	/** Focus the heading and bring it to the top, so the options below it are on screen too. */
	async function show(id: string) {
		await tick();
		const el = document.getElementById(id);
		if (!el) return;
		el.focus({ preventScroll: true });
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		(el.closest('section') ?? el).scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
	}

	function choose(q: Question, value: string) {
		answers = { ...before(q.id), [q.id]: value };
		const next = walk(answers);
		// The focused heading reads the next question, so the announcement only gives the count.
		announce = next.done && next.pool.length === 1 ? `Found: ${fullLabel(next.pool[0])}.` : `${next.pool.length} cittas still fit.`;
		show(next.done ? 'finder-result' : `q-${next.steps.at(-1)?.question.id}`);
	}

	function reopen(q: Question) {
		answers = before(q.id);
		announce = '';
		show(`q-${q.id}`);
	}

	function startOver() {
		answers = {};
		announce = 'Started over.';
		show('q-scope');
	}

	const answerText = (q: Question, id: string) => {
		if (id === UNSURE) return 'Not sure';
		const o = q.options.find((x) => x.id === id);
		return o ? o.label : id;
	};

	// Upekkhā as a feeling is the neutral tone, not the balancing factor tatramajjhattatā.
	const feelingText = (f: string) => (f === 'upekkha' ? 'neutral (upekkhā)' : (feelingLabel[f] ?? f));
	const rootText: Record<CittaRow['roots'], string> = {
		'lobha+moha': 'greed and delusion (lobha, moha)',
		'dosa+moha': 'hatred and delusion (dosa, moha)',
		moha: 'delusion alone (moha)',
		none: 'none: rootless (ahetuka)',
		'alobha+adosa+amoha': 'non-greed, non-hatred, and wisdom (alobha, adosa, amoha)',
		'alobha+adosa': 'non-greed and non-hatred (alobha, adosa)'
	};
	const kammaText: Record<CittaRow['jati'], string> = {
		akusala: 'This moment makes unwholesome kamma.',
		kusala: 'This moment makes wholesome kamma.',
		vipaka: 'This moment makes no kamma. It is kamma arriving, not being made.',
		kiriya: 'This moment makes no kamma. It does its work and leaves no trace.'
	};
	function facts(c: CittaRow): [string, string][] {
		const rows: [string, string][] = [
			['Plane', planeLabel[c.plane]],
			['Nature', jatiLabel[c.jati]],
			['Roots', rootText[c.roots]],
			[
				'Feeling',
				c.feelingInferred
					? 'joy on the 89 reckoning, where it counts as first jhāna; on the 121 reckoning, joy or equanimity by jhāna'
					: feelingText(c.feeling)
			]
		];
		if (c.vk) rows.push(['Association', `${vkPlain[c.vk] ?? c.vk} (${c.vk.replace(/^with(out)? /, '')})`]);
		if (c.prompting) rows.push(['Prompting', c.prompting === 'prompted' ? 'prompted (sasaṅkhārika)' : 'unprompted (asaṅkhārika)']);
		return rows;
	}

	const combos = (c: CittaRow) => `${resolve('/combinations')}#c=${c.id}`;

	const count = (pred: (c: CittaRow) => boolean) => unreachable.filter(pred).length;
	const left = [
		{ n: count((c) => c.group === 'mahavipaka'), text: 'great resultants. They do rebirth-linking, life-continuum, and death for humans and sense-sphere devas, and registration at the end of a process.' },
		{ n: count((c) => c.jati === 'vipaka' && (c.plane === 'rupa' || c.plane === 'arupa')), text: 'fine-material and immaterial resultants. They are rebirth-linking, life-continuum, and death in the Brahmā and immaterial realms.' },
		{ n: count((c) => c.id === 'kiriya-smile'), text: 'smile-producing citta, which arises only in arahants and Buddhas.' }
	];
</script>

<svelte:head>
	<title>Find the citta · Abhidhamma</title>
	<meta
		name="description"
		content="Answer a few plain questions about a moment and find which citta it was, or what would settle it."
	/>
</svelte:head>

<div class="wrap page">
	<p class="eyebrow">Which mind-moment was it?</p>
	<h1>Find the citta</h1>
	<p class="lede">
		Describe a moment in plain terms and narrow the cittas down to one. Where you can’t tell, say so: the page keeps
		every citta that still fits and names what would settle it.
	</p>
	<p class="caption">
		A lived event is a long run of mind-moments. Answer for the one that kept repeating. The questions are
		this site’s wording; every answer is a test on the citta sheet’s own variables.
	</p>

	<p class="visually-hidden" aria-live="polite">{announce}</p>

	{#if !flow.done}
		<p class="caption progress">{flow.pool.length} of {reachable.length} cittas still fit</p>
	{/if}

	<ol class="finder">
		{#each flow.steps as step (step.question.id)}
			{@const q = step.question}
			<li class={{ answered: step.answer !== undefined }}>
				{#if step.answer !== undefined}
					<div class="done-row">
						<span class="done-q">{q.prompt}</span>
						<span class={['done-a', { unsure: step.answer === UNSURE }]}>{answerText(q, step.answer)}</span>
						<button type="button" class="change" onclick={() => reopen(q)} aria-label={`Change answer: ${q.prompt}`}>Change</button>
					</div>
				{:else}
					<fieldset>
						<legend><h2 id={`q-${q.id}`} tabindex="-1">{q.prompt}</h2></legend>
						{#if q.help}<p class="help">{q.help}</p>{/if}
						<div class="options">
							{#each step.options as o (o.id)}
								<button type="button" class="option" onclick={() => choose(q, o.id)}>
									<span class="o-label">{o.label}{#if o.pali}<span class="o-pali">{o.pali}</span>{/if}</span>
									{#if o.hint}<span class="o-hint">{o.hint}</span>{/if}
								</button>
							{/each}
							{#if q.settle}
								<button type="button" class="option option-unsure" onclick={() => choose(q, UNSURE)}>
									<span class="o-label">Not sure</span>
									<span class="o-hint">Keep every option open.</span>
								</button>
							{/if}
							{#each step.ruledOut as r (r.option.id)}
								<div class="option option-out">
									<span class="tag">Ruled out</span>
									<span class="o-label">{r.option.label}{#if r.option.pali}<span class="o-pali">{r.option.pali}</span>{/if}</span>
									<span class="o-hint">
										{#if r.option.hint}{r.option.hint}{/if}
										No citta on the sheet has it with “{answerText(r.by, r.answer)}”.
										<button type="button" class="link" onclick={() => reopen(r.by)} aria-label={`Change answer: ${r.by.prompt}`}>Change that answer</button>
									</span>
								</div>
							{/each}
						</div>
					</fieldset>
				{/if}
			</li>
		{/each}
	</ol>
	{#if !flow.done && Object.keys(answers).length}
		<button type="button" class="button-quiet restart" onclick={startOver}>Start over</button>
	{/if}

	{#if flow.done}
		<section class="result panel" aria-labelledby="finder-result">
			{#if result}
				<p class="eyebrow">The citta</p>
				<h2 id="finder-result" tabindex="-1">{fullLabel(result)}</h2>
				<p class="kamma">
					{result.group === 'magga'
						? 'This moment is wholesome kamma of the highest order. Its fruit is fruition, in the very next moment.'
						: kammaText[result.jati]}
				</p>
				<dl class="facts">
					{#each facts(result) as [k, v] (k)}
						<dt>{k}</dt>
						<dd>{v}</dd>
					{/each}
				</dl>
				{@const fixed = factorsIn(result, 'F')}
				{@const optional = factorsIn(result, 'O')}
				{@const most = maxTogether(result)}
				<p>
					{fixed.length} mental factors are fixed in it{#if result.plane === 'lokuttara'}, counting it as first
						jhāna on the 89 reckoning (33 to 35 in the higher jhānas on the 121){/if}.
					{#if optional.length}
						{optional.length} more can arise in it{#if most < fixed.length + optional.length}, but no more than {most}
							in all at once, because some of them arise only one at a time{/if}.
						{#if optional.includes('thina')}Sloth and torpor come as a pair.{/if}
					{/if}
				</p>
				<div class="hero-actions">
					<a class="button" href={combos(result)}>See its factors</a>
					<button type="button" class="button-quiet" onclick={startOver}>Start over</button>
				</div>
			{:else}
				<p class="eyebrow">Not settled yet</p>
				<h2 id="finder-result" tabindex="-1">{flow.pool.length} cittas still fit</h2>
				{#if open.length}
					<h3>What would settle it</h3>
					<ul class="settle">
						{#each open as s (s.question.id)}
							<li>
								<button type="button" class="link" onclick={() => reopen(s.question)}>{s.question.prompt}</button>
								{s.question.settle}
							</li>
						{/each}
					</ul>
				{/if}
				<h3>The candidates</h3>
				<ul class="candidates">
					{#each flow.pool as c (c.id)}
						<li>
							<a href={combos(c)}>{fullLabel(c)}</a>
							{#if c.feelingInferred}<span class="caption">joy on the 89 reckoning</span>{/if}
						</li>
					{/each}
				</ul>
				<div class="hero-actions">
					<button type="button" class="button-quiet" onclick={startOver}>Start over</button>
				</div>
			{/if}
		</section>
	{/if}

	<section class="panel left-out">
		<h2>Not on this page</h2>
		<p>
			The finder reaches {reachable.length} of the 89. It leaves out the resultants that are the background of a life rather than responses, and one arahant-only citta:
		</p>
		<ul>
			{#each left as l (l.text)}
				<li><strong>{l.n}</strong> {l.text}</li>
			{/each}
		</ul>
		<p>
			All 89 are in <a href={resolve('/combinations')}>Combinations</a>, and the
			<a href={resolve('/sheets/[slug]', { slug: 'citta' })}>citta sheet</a> is the source for every one.
		</p>
	</section>
</div>

<style>
	.finder {
		list-style: none;
		padding: 0;
		margin: 2rem 0 0;
		display: grid;
		gap: 0.6rem;
	}
	.finder > li.answered {
		border-bottom: 1px solid var(--line);
		padding-bottom: 0.5rem;
	}
	.done-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.8rem;
	}
	@media (max-width: 40rem) {
		.done-row {
			display: grid;
			grid-template-columns: 1fr auto;
		}
		.done-q {
			grid-column: 1 / -1;
		}
	}
	.done-q {
		color: var(--muted);
		font-size: 0.95rem;
	}
	.done-a {
		font-weight: 600;
	}
	.done-a.unsure {
		color: var(--muted);
		font-style: italic;
	}
	.change {
		margin-left: auto;
		padding: 0.2rem 0.7rem;
		font-size: 0.88rem;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 1rem 0 0;
		min-width: 0;
	}
	legend {
		padding: 0;
	}
	legend h2 {
		margin: 0 0 0.3rem;
	}
	.help {
		color: var(--muted);
		max-width: var(--measure);
	}
	.options {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		gap: 0.6rem;
		margin-top: 0.8rem;
	}
	.option {
		display: grid;
		gap: 0.25rem;
		text-align: left;
		align-content: start;
		border-radius: 0.9rem;
		padding: 0.8rem 1rem;
	}
	.option:hover {
		box-shadow: inset 0 0 0 2px var(--accent);
	}
	.option-unsure {
		background: transparent;
		box-shadow: none;
		border: 1.5px dashed var(--line);
	}
	.option-out {
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--line);
		opacity: 0.75;
	}
	.tag {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.progress {
		margin: 2rem 0 0;
	}
	.progress + .finder {
		margin-top: 0.6rem;
	}
	.restart {
		margin-top: 1rem;
	}
	.result h3 {
		margin-top: 1rem;
	}
	.o-label {
		font-weight: 600;
	}
	.o-pali {
		font-family: var(--serif);
		font-style: italic;
		font-weight: 400;
		color: var(--muted);
		margin-left: 0.45rem;
	}
	.o-hint {
		color: var(--muted);
		font-size: 0.92rem;
		line-height: 1.45;
	}
	.result h2:focus,
	legend h2:focus {
		outline: none;
	}
	.kamma {
		font-family: var(--serif);
		font-size: 1.15rem;
	}
	.facts {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.3rem 1rem;
		margin: 1rem 0;
	}
	.facts dt {
		color: var(--muted);
	}
	.facts dd {
		margin: 0;
	}
	.settle,
	.candidates {
		padding-left: 1.2rem;
	}
	.settle li,
	.candidates li {
		margin-bottom: 0.35rem;
	}
	.link {
		background: none;
		box-shadow: none;
		padding: 0;
		border-radius: 0;
		display: inline;
		text-align: left;
		color: var(--accent-ink);
		text-decoration: underline;
		text-underline-offset: 0.18em;
		font-weight: 600;
		margin-right: 0.3rem;
	}
	.left-out ul {
		padding-left: 1.2rem;
	}
</style>
