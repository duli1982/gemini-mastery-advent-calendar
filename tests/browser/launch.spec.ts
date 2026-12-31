import {test,expect} from './fixtures';

test('phone search reaches a discovery and a recipe, and respects release dates',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 const query=page.getByRole('searchbox');
 await page.getByLabel('What do you need to get done?').fill('spreadsheet problem');
 await page.getByRole('button',{name:'Find help'}).click();
 await page.getByRole('button',{name:/Diagnose a Spreadsheet Problem/}).click();
 await expect(page).toHaveURL(/door=8$/);
 await page.goBack();
 await expect(query).toHaveValue('spreadsheet problem');
 await query.fill('workspace studio');
 await page.getByRole('heading',{name:'Automation recipes'}).waitFor();
 await page.locator('.match-links').filter({hasText:'Automation recipes'}).getByRole('button').first().click();
 await expect(page).toHaveURL(/view=automation&recipe=/);
 await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
 await page.goto('http://127.0.0.1:3007/?view=discover&q=spreadsheet+problem');
 await page.getByRole('button',{name:/Diagnose a Spreadsheet Problem.*Opens 8 Dec 2027/}).click();
 await expect(page.getByText('Your practice prompt')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:/opens on 8 December/})).toBeVisible();
});

test('workspace shortcuts focus the requested section and repeated saves keep one template',async({page})=>{
 await page.goto('/?view=advent&door=8');
 await page.getByText('Use this for my work',{exact:true}).click();
 await page.getByText('Customise this prompt',{exact:true}).click();
 await page.getByLabel('Template name').fill('A'.repeat(150));
 await page.getByRole('button',{name:'Save my template'}).dblclick();
 await page.getByRole('button',{name:'My Workspace',exact:true}).click();
 await page.setViewportSize({width:320,height:820});
 await page.getByRole('button',{name:'Prompts',exact:true}).click();
 await expect(page.locator('#personal-prompt-templates')).toBeFocused();
 await expect(page.locator('.personal-templates .catalogue-card')).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Backup',exact:true}).click();
 await expect(page.locator('.backup-panel')).toBeFocused();
});
test('unsaved draft survives internal navigation without being submitted',async({page})=>{
 await page.goto('/?view=community');
 await page.getByLabel('Workflow title',{exact:true}).fill('Practice handoff');
 await page.getByRole('button',{name:'Home',exact:true}).click();
 await page.getByRole('button',{name:'Community contributions',exact:true}).click();
 await expect(page.getByLabel('Workflow title',{exact:true})).toHaveValue('Practice handoff');
 await expect(page.getByText(/Unsaved edits restored/)).toBeVisible();
 await page.getByRole('button',{name:'Save local draft'}).click();
 await expect(page.getByText(/Draft saved locally/)).toBeVisible();
 await expect(page.getByText(/Unsaved edits/)).toHaveCount(0);
});
