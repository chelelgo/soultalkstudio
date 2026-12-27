-- Run ONCE in Supabase → SQL Editor. Creates the blog table and copies in your current articles.
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  category text not null default '', title text not null, body text not null,
  image text not null default '', published boolean not null default true
);
alter table public.posts enable row level security;
insert into public.posts (category, title, body, image, created_at)
select * from (values
('Event Recaps','Inside Mamba Village: What October 3rd Taught Us About Suicide Prevention Among Us','On Saturday 3 October, Soul Talk gathered at Mamba Village in Nairobi for our third edition, Suicide Prevention Among Us. It was a day built around one simple idea: the people closest to us are often the first to notice when something is wrong, and the first who can help.

## A day designed for connection

We wanted the day to feel nothing like a lecture. There were games to break the ice, gifts, time to network and eat together, a Color Fest, and karaoke for when the energy needed somewhere to go. Seven activities, one purpose: help people relax enough to be honest.

## Soul Arena: where the real conversations happened

The heart of the day was Soul Arena, our open-floor segment. People stood up, spoke, listened, and were met with care instead of judgment. Nobody was asked to perform. Speaking was welcome, and so was simply being there to hold space for someone else.

## What we took away

Suicide prevention is not only the work of professionals. It starts with presence: noticing when a friend goes quiet, asking directly how they are, and staying with the answer. Silence around suicide protects no one. Conversation does.

If you are struggling, you do not have to carry it alone. Befrienders Kenya can be reached on +254 722 178 177, and the Kenya Red Cross line is 1199.','assets/images/photo-19.jpg',now() - interval '0 minutes'),
('Event Recaps','More Than a Picnic: Reflecting on Our First Gathering at Uhuru Park','Our very first gathering was a picnic at Uhuru Park on 23 May. It was more than a picnic: a beautiful day of connection, conversations, laughter, and creating a space where everyone could simply be themselves.

## Why a picnic?

Conversations about mental health usually happen somewhere formal, and formality makes honesty harder. So we started on the grass, with blankets, snacks and no agenda beyond showing up. When the setting relaxes, people do too.

## Circles on the grass

As the afternoon went on, small circles formed and the talk moved from small talk to the real stuff. Laughter and vulnerability sat side by side, and that mix became the Soul Talk signature.

## What it proved

People open up when they feel safe, and safety is built through small, kind choices: a warm welcome, a listening ear, a promise that what is shared stays shared. That first picnic made the idea real, and it led straight to Mamba Village.','assets/images/photo-35.jpg',now() - interval '1 minutes'),
('Mental Health','How to Check In on a Strong Friend (And Really Mean It)','Some of the people we love most are the ones who never seem to need anything. They organise, advise and hold everyone else together. Checking in on them takes a little more care.

## Why strong friends go quiet

When you are always the reliable one, it can feel like there is nowhere to put the weight down. “I’m fine” becomes automatic, not because it is true, but because it is easier than explaining.

## Make the check-in specific

“How are you?” invites a default answer. Try something that shows you have noticed: “You’ve seemed quieter lately. How are you, really?” Choose a private moment, and let them know you have time.

## Then wait

Silence is an invitation. Resist the urge to fill it. Give them room to decide how much to say.

## Do not rush to fix

You do not need the perfect advice. Say “thank you for telling me,” ask what would help, and let them lead. Often being heard is the help.

## Follow up

Send a message a few days later. Consistency says more than any single conversation, and it tells them the offer was real.

## When it feels serious

If someone talks about harming themselves or ending their life, take it seriously, stay with them, and help them reach support. In Kenya you can call Befrienders Kenya on +254 722 178 177 or the Kenya Red Cross on 1199. In an emergency, contact emergency services.','assets/images/photo-17.jpg',now() - interval '2 minutes'),
('Peer Stories','Why Safe Spaces Matter: The Power of Peer Support in Kenya','In Kenya, talking about mental health still carries stigma. Many people carry heavy things quietly because they are not sure where it is safe to say them out loud. Safe spaces change that.

## What makes a space safe

It is not the venue. It is the agreements. At Soul Talk we ask everyone to honour four: confidentiality, speaking from the “I”, active listening, and coming as you are. These small rules make it possible to be honest without fear.

## Why peers matter

Peer support works because shared experience dissolves shame. When someone says “me too,” isolation loosens. You do not need a title to offer that. You need to listen well and to be honest about your own story.

## What safe spaces are not

A peer circle is not a replacement for therapy or crisis care. It is often the first door people feel brave enough to open, and from there it becomes easier to ask for professional help when it is needed.

## Start small

You can begin with one conversation and one trusted friend. Ask, listen, keep it private. Communities of care are built from moments like that.','assets/images/photo-14.jpg',now() - interval '3 minutes')
) v where not exists (select 1 from public.posts);
