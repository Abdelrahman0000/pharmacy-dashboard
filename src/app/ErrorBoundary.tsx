import {Component,type ErrorInfo,type ReactNode} from 'react'
import {ErrorState} from '../ui/ErrorState/ErrorState'
type Props={children:ReactNode}
type State={failed:boolean}
export class ErrorBoundary extends Component<Props,State>{state:State={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(_error:Error,_info:ErrorInfo){}render(){if(this.state.failed)return <main dir="rtl"><ErrorState title="حدث خطأ في لوحة الإدارة" description="تعذر عرض الصفحة. أعد تحميل التطبيق، وإذا استمرت المشكلة تواصل مع مسؤول النظام."/></main>;return this.props.children}}
