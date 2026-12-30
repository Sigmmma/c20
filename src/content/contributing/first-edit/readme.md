---
title: Your first edit
about: guide
keywords:
  - contribute
  - first time
  - github
  - pull request
  - fork
---
In this guide you'll make your first edit to c20, from clicking the edit button to seeing your change on the site. It all happens in your browser and an editor checks every change before it goes live, so don't worry about breaking anything.

{% figure src="first-edit.mp4" srcLight="first-edit-light.mp4" alt="An animation of the whole process: clicking the edit button on a c20 page, forking the wiki on GitHub, fixing a typo, proposing the change, opening a pull request, and an editor merging it. The same steps are written out on this page." inline=true %}
Fixing a typo from start to finish. There's no sound, so you're not missing anything.
{% /figure %}

# Making the edit
1. Click the **edit button** next to the title of the page you want to change. GitHub will ask you to sign in, or to create an account if you don't have one (it's free).
1. Click **Fork this repository**. A _fork_ is your own copy of the wiki's files, and you only need to create it once.
1. Make your change. Pages are written in [Markdown](https://www.markdownguide.org/basic-syntax), which you may be familiar with from Discord or Reddit. The section between the two `---` lines at the top is the page's [metadata](~contributing/writing-pages#page-metadata), which you can usually leave alone.
1. Click **Commit changes...**, write a few words describing what you changed, then click **Propose changes**.
1. GitHub now shows you what's different. If it looks right, click **Create pull request**. A _pull request_ is how you ask us to add your change to the wiki.
1. Tell us what you changed and how you know it's correct, then click **Create pull request** again to send it.

# What happens next
GitHub first runs some automatic checks, like whether every image on the page exists. If one fails it will point to the line with the problem, and you can ask us if you're not sure how to fix it.

An editor will then review your pull request and might reply with questions or suggestions. GitHub will email you when they do, and you can reply on the pull request's page.

Once it's approved, an editor will _merge_ it. The wiki then rebuilds itself and your change goes live. Congratulations, you're a c20 contributor!

# Getting stuck
Ask in our [Discord server](DISCORD_URL) and someone will help you out. You can also post your change in the **#wiki-dump** channel and leave the GitHub part to an editor.

If you've caught the bug and want to write whole pages, see [becoming an editor](~contributing#becoming-an-editor).
