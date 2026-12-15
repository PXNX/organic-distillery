<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import {
		buildContactMailto,
		formatContactMessage,
		validateContact,
		type ContactErrors,
		type ContactValues
	} from '#lib/features/contact.js';
	import { trackEvent } from '#lib/features/telemetry.js';

	const MAX_MESSAGE_LENGTH = 2000;

	let values = $state<ContactValues>({ name: '', place: '', email: '', message: '' });
	let errors = $state<ContactErrors>({});
	let submitted = $state(false);
	let copied = $state(false);

	const mailto = $derived(buildContactMailto(values));

	function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		errors = validateContact(values);
		submitted = Object.keys(errors).length === 0;
		if (submitted) trackEvent('contact_submit');
		copied = false;
	}

	async function copyMessage() {
		try {
			await navigator.clipboard.writeText(formatContactMessage(values));
			copied = true;
		} catch {
			copied = false;
		}
	}
</script>

<form class="contact-form" aria-label="Kontaktformular" onsubmit={onSubmit} novalidate>
	<div class="contact-form__row">
		<div class="contact-form__cell">
			<label class="contact-form__field">
				<span class="contact-form__label">{m.contact_name()} *</span>
				<input
					type="text"
					name="your-name"
					autocomplete="name"
					placeholder={m.contact_name_placeholder()}
					maxlength="400"
					bind:value={values.name}
					aria-invalid={Boolean(errors.name)}
					aria-describedby={errors.name ? 'contact-name-error' : undefined}
				/>
			</label>
			{#if errors.name}<span class="contact-form__error" id="contact-name-error">{errors.name}</span
				>{/if}
		</div>

		<label class="contact-form__field">
			<span class="contact-form__label">{m.contact_place()}</span>
			<input
				type="text"
				name="place"
				autocomplete="address-level2"
				placeholder={m.contact_place_placeholder()}
				maxlength="400"
				bind:value={values.place}
			/>
		</label>
	</div>

	<label class="contact-form__field">
		<span class="contact-form__label">{m.contact_email()} *</span>
		<input
			type="email"
			name="email"
			autocomplete="email"
			inputmode="email"
			placeholder={m.contact_email_placeholder()}
			maxlength="400"
			bind:value={values.email}
			aria-invalid={Boolean(errors.email)}
			aria-describedby={errors.email ? 'contact-email-error' : undefined}
		/>
	</label>
	{#if errors.email}<span class="contact-form__error" id="contact-email-error">{errors.email}</span
		>{/if}

	<label class="contact-form__field">
		<span class="contact-form__label">{m.contact_message()} *</span>
		<textarea
			name="message"
			rows="12"
			maxlength={MAX_MESSAGE_LENGTH}
			placeholder={m.contact_message_placeholder()}
			bind:value={values.message}
			aria-invalid={Boolean(errors.message)}
			aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-count'}
		></textarea>
		<span class="contact-form__count" id="contact-message-count">
			{m.contact_counter({ count: values.message.length, max: MAX_MESSAGE_LENGTH })}
		</span>
	</label>
	{#if errors.message}<span class="contact-form__error" id="contact-message-error"
			>{errors.message}</span
		>{/if}

	<button class="mystic-btn contact-form__submit" type="submit">{m.contact_submit()}</button>
</form>

{#if submitted}
	<div class="contact-form__success" role="status">
		<p>{m.contact_ready()}</p>
		<a class="mystic-btn" href={mailto}>{m.contact_open_mail()}</a>
		<button type="button" class="mystic-btn" onclick={copyMessage}>
			{copied ? m.contact_copied() : m.contact_copy()}
		</button>
	</div>
{/if}
