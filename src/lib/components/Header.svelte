<script>
	import { browser } from '$app/environment';
	import { base } from '$app/paths';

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
	<div class="row d-flex justify-content-between align-items-center h-100">
		<div class="col-auto">
			<a class="nome" href="{base}/">Information design lab</a>
		</div>
		<div class="col-auto d-none d-md-block">
			<img class="logo" src="{base}/logo_srm.png" alt="Information design lab" />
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
			font-size: 18px;
		}
	}
</style>
