/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

export const signupStaff = async (
	invitationCode: string,
	password: string,
	confirmPassword: string,
): Promise<any> => {
	try {
		await new Promise((resolve) => setTimeout(resolve, 1000));

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		const endpoint = `${BASE_URL?.replace(/\/$/, '')}/api/v1/Authentication/signup-staff`;

		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
				Origin: 'http://localhost:3000', // Changed to http as standard for local dev
			},
			body: JSON.stringify({
				invitationCode: invitationCode.trim(),
				password: password,
				confirmPassword: confirmPassword,
			}),
		});

		const text = await response.text();
		let data;
		try {
			data = JSON.parse(text);
		} catch (e) {
			data = { message: text };
		}

		if (!response.ok) {
			return {
				statusCode: response.status,
				status: false,
				message: data.message || 'Invitation does not exist',
			};
		}

		// --- EMAIL SNIFFER ---
		// If the API doesn't return data.email, we try to find an email inside the message string
		let extractedEmail = data.data?.email;
		if (!extractedEmail && typeof data.message === 'string') {
			const emailMatch = data.message.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
			if (emailMatch) extractedEmail = emailMatch[0];
		}

		return {
			statusCode: response.status,
			status: true,
			message: data.message,
			data: {
				...data.data,
				email: extractedEmail, // We explicitly pass the email back here
			},
		};
	} catch (error: any) {
		console.error('🌐 CONNECTION ERROR:', error.message);
		return {
			statusCode: 500,
			status: false,
			message: 'Service unavailable',
		};
	}
};