<script>
	import { browser } from '$app/environment';
	import { base } from '$app/paths';
	import { page } from '$app/stores';

	let lastScrollTop = 0;
	let headerElement;

	$effect(() => {
		if (browser) {
			const handleScroll = () => {
				const st = window.pageYOffset || document.documentElement.scrollTop;
				if (st > lastScrollTop) {
					// Scrolling down
					headerElement.style.transform = 'translateY(-100%)';
				} else {
					// Scrolling up
					headerElement.style.transform = 'translateY(0)';
				}
				lastScrollTop = st <= 0 ? 0 : st;
			};

			window.addEventListener('scroll', handleScroll);
			return () => {
				window.removeEventListener('scroll', handleScroll);
			};
		}
	});
</script>

<header
	bind:this={headerElement}
	class="container-fluid bg-black header sticky-top border-2 border-bottom"
>
	<div class="riga">
		<div>
			<a class="nome" href="{base}/">Information design lab</a>
		</div>
		<div class="destra">
			<nav>
				{#each [['Progetti', '/progetti'], ['Il laboratorio', '/laboratorio']] as [nome, via]}
					<a
						class="voce"
						href="{base}{via}"
						aria-current={$page.url.pathname === base + via ? 'page' : null}>{nome}</a
					>
				{/each}
			</nav>
			<img class="logo d-none d-md-block" src="{base}/logo_srm.png" alt="Information design lab" />
		</div>
	</div>
</header>

<style>
	.nome {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: #fff;
		font-size: 22px;
		font-weight: 500;
		text-decoration: none;
		text-transform: uppercase;
	}
	.riga {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		height: 100%;
		white-space: nowrap;
	}
	nav {
		display: flex;
		gap: 28px;
	}
	.destra {
		display: flex;
		align-items: center;
		gap: 32px;
	}
	.voce {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: #fff;
		font-size: 16px;
		font-weight: 500;
		text-decoration: none;
		text-underline-offset: 5px;
	}
	.voce:hover,
	.voce[aria-current] {
		text-decoration: underline;
	}
	.header {
		height: 64px;
		transition: transform 0.3s ease-in-out;
	}
	.logo {
		height: 24px;
		width: auto;
	}
	/* On phones the pages go on a second line, under the name. */
	@media (max-width: 640px) {
		.header {
			height: auto;
			padding-top: 4px;
			padding-bottom: 4px;
		}
		.riga {
			flex-direction: column;
			align-items: flex-start;
			gap: 0;
		}
		.nome {
			min-height: 40px;
			font-size: 18px;
		}
		.voce {
			min-height: 40px;
		}
	}
</style>
