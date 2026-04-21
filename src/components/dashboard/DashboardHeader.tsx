/* eslint-disable @typescript-eslint/no-unused-vars */
export default function DashboardHeader() {
	const currentDate = new Date().toLocaleDateString('en-US', {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	});

	return (
		<div className='flex flex-col md:flex-row md:items-center justify-between'>
			<div>
				<h1 className='font-dm-sans font-semibold text-[28px] leading-tight tracking-[-0.02em] text-[#101828]'>
					Executive Dashboard
				</h1>
				<p className='font-dm-sans font-medium text-base leading-tight tracking-[-0.03em] text-[#667085] mt-1'>
					Organization-wide overview and team performance metrics
				</p>
			</div>
		</div>
	);
}
