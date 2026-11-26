import {type Page} from '@playwright/test';
import ko from '../../../src/lib/i18n/messages/ko.json' with {type:'json'};
import en from '../../../src/lib/i18n/messages/en.json' with {type:'json'};
export async function openReview(page:Page){
 const next=page.getByRole('button',{name: /^(이 회로 확인하기|Review this circuit)$/,exact:true});
 if(await next.isVisible())await next.click();
}
export async function openLegacy(page:Page){await openReview(page);const details=page.getByTestId('prelab-legacy');if(await details.count()&&!await details.evaluate(e=>(e as HTMLDetailsElement).open))await details.locator(':scope > summary').click();}
export async function openAdvanced(page:Page){await openReview(page);const edit=page.getByRole('button',{name: /^(회로 정보 수정|Edit circuit information)$/,exact:true});if(await edit.isVisible())await edit.click();const details=page.getByTestId('import-advanced');if(await details.count()&&!await details.evaluate(e=>(e as HTMLDetailsElement).open))await details.locator(':scope > summary').click();}
void ko;void en;
