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
			<a
				class="voce"
				href="{base}/laboratorio"
				aria-current={$page.url.pathname === `${base}/laboratorio` ? 'page' : null}
				>Il laboratorio</a
			>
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
	@media (max-width: 640px) {
		.nome {
			font-size: clamp(14px, 4.4vw, 16px);
		}
		.voce {
			font-size: 15px;
		}
	}
</style>
