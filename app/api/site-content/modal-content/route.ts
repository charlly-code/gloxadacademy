import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Get modal content from site content
    const modalContent = await prisma.siteContent.findMany({
      where: {
        key: {
          in: [
            'withdrawal_modal_title',
            'withdrawal_amount_label',
            'withdrawal_bank_label',
            'withdrawal_account_label',
            'withdrawal_submit_text',
            'preview_modal_title',
            'preview_modal_confirm_text',
            'progress_modal_title',
            'progress_modal_message',
            'insufficient_balance_title',
            'insufficient_balance_message',
            'success_modal_title',
            'success_modal_message',
            'failed_modal_title',
            'failed_modal_message'
          ]
        }
      }
    })

    // Convert to key-value pairs
    const contentMap = modalContent.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {} as Record<string, string>)

    // Get banks from payments API or use defaults
    let banks = []
    try {
      const banksRes = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/payments?list=banks&country=NG`)
      if (banksRes.ok) {
        const banksData = await banksRes.json()
        if (Array.isArray(banksData) && banksData.length > 0) {
          banks = banksData.filter((b: any) => b?.name && b?.code)
            .map((b: any) => ({ name: String(b.name), code: String(b.code) }))
            .sort((a: any, b: any) => a.name.localeCompare(b.name))
        }
      }
    } catch (error) {
      console.error('Error fetching banks:', error)
    }

    // Fallback banks if API fails
    if (banks.length === 0) {
      banks = [
        { name: 'Access Bank', code: '044' },
        { name: 'GTBank', code: '058' },
        { name: 'First Bank of Nigeria', code: '011' },
        { name: 'United Bank for Africa', code: '033' },
        { name: 'Zenith Bank', code: '057' },
        { name: 'Fidelity Bank', code: '070' },
        { name: 'Union Bank', code: '032' },
        { name: 'Sterling Bank', code: '232' },
        { name: 'Wema Bank', code: '035' },
        { name: 'Polaris Bank', code: '076' }
      ]
    }

    return NextResponse.json({
      modals: {
        withdrawal: {
          title: contentMap.withdrawal_modal_title || 'Withdraw Money',
          amountLabel: contentMap.withdrawal_amount_label || 'Amount (₦)',
          bankLabel: contentMap.withdrawal_bank_label || 'Select Bank',
          accountLabel: contentMap.withdrawal_account_label || 'Account Number',
          submitText: contentMap.withdrawal_submit_text || 'Continue',
          requiredError: 'All fields are required',
          invalidAmountError: 'Please enter a valid amount',
          processingError: 'Withdrawal failed'
        },
        preview: {
          title: contentMap.preview_modal_title || 'Preview Withdrawal',
          confirmText: contentMap.preview_modal_confirm_text || 'Confirm Withdrawal',
          cancelText: 'Cancel',
          amountLabel: 'Amount',
          bankLabel: 'Bank',
          accountLabel: 'Account Number',
          nameLabel: 'Account Name'
        },
        progress: {
          title: contentMap.progress_modal_title || 'Processing Withdrawal',
          message: contentMap.progress_modal_message || 'Please wait while we process your withdrawal request...',
          processingText: 'Processing...'
        },
        insufficientBalance: {
          title: contentMap.insufficient_balance_title || 'Insufficient Balance',
          message: contentMap.insufficient_balance_message || 'You do not have enough balance to make this withdrawal.',
          okText: 'OK'
        },
        success: {
          title: contentMap.success_modal_title || 'Withdrawal Successful',
          message: contentMap.success_modal_message || 'Your withdrawal request has been submitted successfully. You will receive the funds within 24 hours.',
          okText: 'OK'
        },
        failed: {
          title: contentMap.failed_modal_title || 'Withdrawal Failed',
          message: contentMap.failed_modal_message || 'Your withdrawal request could not be processed. Please try again or contact support.',
          retryText: 'Try Again',
          cancelText: 'Cancel'
        }
      },
      banks
    })
  } catch (error) {
    console.error('Error fetching modal content:', error)
    
    // Fallback content
    return NextResponse.json({
      modals: {
        withdrawal: {
          title: 'Withdraw Money',
          amountLabel: 'Amount (₦)',
          bankLabel: 'Select Bank',
          accountLabel: 'Account Number',
          submitText: 'Continue',
          requiredError: 'All fields are required',
          invalidAmountError: 'Please enter a valid amount',
          processingError: 'Withdrawal failed'
        },
        preview: {
          title: 'Preview Withdrawal',
          confirmText: 'Confirm Withdrawal',
          cancelText: 'Cancel',
          amountLabel: 'Amount',
          bankLabel: 'Bank',
          accountLabel: 'Account Number',
          nameLabel: 'Account Name'
        },
        progress: {
          title: 'Processing Withdrawal',
          message: 'Please wait while we process your withdrawal request...',
          processingText: 'Processing...'
        },
        insufficientBalance: {
          title: 'Insufficient Balance',
          message: 'You do not have enough balance to make this withdrawal.',
          okText: 'OK'
        },
        success: {
          title: 'Withdrawal Successful',
          message: 'Your withdrawal request has been submitted successfully. You will receive the funds within 24 hours.',
          okText: 'OK'
        },
        failed: {
          title: 'Withdrawal Failed',
          message: 'Your withdrawal request could not be processed. Please try again or contact support.',
          retryText: 'Try Again',
          cancelText: 'Cancel'
        }
      },
      banks: [
        { name: 'Access Bank', code: '044' },
        { name: 'GTBank', code: '058' },
        { name: 'First Bank of Nigeria', code: '011' },
        { name: 'United Bank for Africa', code: '033' },
        { name: 'Zenith Bank', code: '057' }
      ]
    })
  }
}
